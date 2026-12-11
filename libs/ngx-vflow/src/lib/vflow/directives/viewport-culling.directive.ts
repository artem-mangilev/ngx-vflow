import {
  DestroyRef,
  Directive,
  EffectRef,
  Injector,
  NgZone,
  WritableSignal,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FlowEntitiesService } from '../services/flow-entities.service';
import { FlowSettingsService } from '../services/flow-settings.service';
import { ViewportService } from '../services/viewport.service';
import { NodeModel } from '../models/node.model';
import { EdgeModel } from '../models/edge.model';
import { SpatialIndex } from '../utils/spatial-index';
import { Rect } from '../interfaces/rect';
import { getViewportBounds } from '../utils/viewport';
import { rectsIntersect } from '../utils/rect';
import { FlowRenderingService } from '../services/flow-rendering.service';

/** An entity a gesture moved out of view is reported this long after it left at the latest. */
const LEAVE_DELAY_MS = 300;

/** How many entities one tracker effect follows. */
const TRACKER_SIZE = 64;

type Entity = NodeModel | EdgeModel;

/** An effect that follows the rects of its entities. */
interface Tracker<T> {
  entities: WritableSignal<T[]>;
  ref: EffectRef;
}

/** The tracker of every entity; `open` is the one that takes the next entity. */
interface Trackers<T> {
  of: Map<T, Tracker<T>>;
  open: Tracker<T> | null;
}

/**
 * A host directive of the flow that maintains `inViewport` of every node and edge from a spatial index, so that a viewport change costs the entities
 * near the viewport rather than a scan of the whole graph. Tracker effects follow the rects of the entities, 64 to
 * an effect: with one effect per entity every change detection pass would walk as many effects as the graph has
 * entities. Moving a node updates the index for that node and its edges only.
 *
 * An entity that enters the viewport is reported at once. Those a viewport gesture moves out of view are reported
 * together, when the gesture ends or 300 ms after the first of them left: hiding each at once would spend a style
 * recalculation per frame on something already outside the viewport, and keeping them all until the end makes every
 * frame of a long pan lay out what it has passed. A change of the entity's own geometry reports both directions at
 * once, because no gesture end follows it.
 *
 * @internal A host directive of `vflow`, exported only because the compiler requires it in the entry point.
 */
@Directive()
export class ViewportCullingDirective {
  private readonly entities = inject(FlowEntitiesService);
  private readonly settings = inject(FlowSettingsService);
  private readonly viewport = inject(ViewportService);
  private readonly injector = inject(Injector);
  private readonly zone = inject(NgZone);
  private readonly rendering = inject(FlowRenderingService);

  private readonly nodeIndex = new SpatialIndex<NodeModel>();
  private readonly edgeIndex = new SpatialIndex<EdgeModel>();
  private readonly nodeTrackers: Trackers<NodeModel> = { of: new Map(), open: null };
  private readonly edgeTrackers: Trackers<EdgeModel> = { of: new Map(), open: null };
  /** Entities whose `inViewport` is true. */
  private readonly inside = new Set<Entity>();
  /** Members of {@link inside} that the current gesture moved out of view. */
  private readonly leaving = new Set<Entity>();
  private bounds: Rect | null = null;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const nodes = this.entities.nodes();
      untracked(() => this.track(nodes, this.nodeTrackers, this.nodeIndex, nodeRect));
    });
    effect(() => {
      // Only culling reads `inViewport` of an edge, and the bounds of a path may cost a layout.
      const edges = this.settings.virtualization() ? this.entities.validEdges() : [];
      untracked(() => this.track(edges, this.edgeTrackers, this.edgeIndex, edgeRect));
    });
    effect(() => {
      const bounds = this.currentBounds();
      untracked(() => this.moveViewport(bounds));
    });
    this.viewport.viewportChangeEnd$.pipe(takeUntilDestroyed()).subscribe(() => this.sync());
    inject(DestroyRef).onDestroy(() => {
      this.clearLeaveTimer();
      for (const trackers of [this.nodeTrackers, this.edgeTrackers]) {
        for (const tracker of new Set<Tracker<Entity>>(trackers.of.values())) tracker.ref.destroy();
        trackers.of.clear();
      }
    });
  }

  /** Reports every entity against the current viewport at once, including those a gesture moved out of view. */
  public sync(): void {
    this.clearLeaveTimer();
    this.apply(this.currentBounds(), true);
  }

  private currentBounds(): Rect {
    return getViewportBounds(
      this.viewport.readableViewport(),
      this.settings.computedFlowWidth(),
      this.settings.computedFlowHeight(),
    );
  }

  private moveViewport(bounds: Rect) {
    this.apply(bounds, false);
    if (bounds.width > 0 && bounds.height > 0) this.rendering.cullingSynced.set(true);
    if (this.leaving.size > 0) this.scheduleLeave();
  }

  private apply(bounds: Rect, leaveNow: boolean) {
    this.bounds = bounds;
    const visible = new Set<Entity>(this.nodeIndex.query(bounds));
    for (const edge of this.edgeIndex.query(bounds)) visible.add(edge);
    for (const entity of visible) this.report(entity, true, true);
    for (const entity of [...this.inside]) if (!visible.has(entity)) this.report(entity, false, leaveNow);
  }

  private report(entity: Entity, visible: boolean, leaveNow: boolean) {
    if (visible) {
      this.leaving.delete(entity);
      if (!this.inside.has(entity)) {
        this.inside.add(entity);
        entity.inViewport.set(true);
        this.mount(entity);
      }
    } else if (this.inside.has(entity)) {
      if (leaveNow) {
        this.inside.delete(entity);
        this.leaving.delete(entity);
        entity.inViewport.set(false);
      } else {
        this.leaving.add(entity);
      }
    }
  }

  /** Puts the entity in the index and reports it if its rect changed: a tracker places every entity it follows. */
  private place<T extends Entity>(entity: T, index: SpatialIndex<T>, rect: Rect | null) {
    const changed = rect ? index.set(entity, rect) : index.delete(entity);
    if (changed && this.bounds) this.report(entity, rect !== null && rectsIntersect(rect, this.bounds), true);
  }

  private track<T extends Entity>(
    list: T[],
    trackers: Trackers<T>,
    index: SpatialIndex<T>,
    rectOf: (entity: T) => Rect | null,
  ) {
    const current = new Set(list);
    for (const [entity, tracker] of trackers.of) {
      if (current.has(entity)) continue;
      trackers.of.delete(entity);
      tracker.entities.update((entities) => entities.filter((other) => other !== entity));
      if (tracker.entities().length === 0) {
        tracker.ref.destroy();
        if (trackers.open === tracker) trackers.open = null;
      }
      index.delete(entity);
      this.inside.delete(entity);
      this.leaving.delete(entity);
    }
    for (const entity of list) {
      if (trackers.of.has(entity)) continue;
      if (!trackers.open || trackers.open.entities().length >= TRACKER_SIZE) {
        trackers.open = this.createTracker(index, rectOf);
      }
      trackers.open.entities.update((entities) => [...entities, entity]);
      trackers.of.set(entity, trackers.open);
      // Placed at once: the effect of the tracker first runs later.
      this.place(entity, index, rectOf(entity));
    }
  }

  private createTracker<T extends Entity>(index: SpatialIndex<T>, rectOf: (entity: T) => Rect | null): Tracker<T> {
    const entities = signal<T[]>([]);
    const ref = effect(
      () => {
        for (const entity of entities()) {
          const rect = rectOf(entity);
          untracked(() => this.place(entity, index, rect));
        }
      },
      { injector: this.injector, manualCleanup: true },
    );
    return { entities, ref };
  }

  /**
   * Mounts a node that enters the viewport, and both ends of an edge that does, so the edge can be drawn. A node is
   * mounted with its whole group, from the top parent down, so a parent is never sized around part of its children.
   */
  private mount(entity: Entity) {
    const nodes = entity instanceof NodeModel ? [entity] : [entity.source(), entity.target()];
    for (const node of nodes) if (node && !node.mountRequested()) mountGroup(node);
  }

  private scheduleLeave() {
    // A running timer is kept: restarted on every change, it would not fire before the motion stops.
    if (this.leaveTimer !== null) return;
    this.zone.runOutsideAngular(() => {
      this.leaveTimer = setTimeout(() => {
        this.leaveTimer = null;
        this.zone.run(() => this.sync());
      }, LEAVE_DELAY_MS);
    });
  }

  private clearLeaveTimer() {
    if (this.leaveTimer !== null) clearTimeout(this.leaveTimer);
    this.leaveTimer = null;
  }
}

function nodeRect(node: NodeModel): Rect {
  const { x, y } = node.globalPoint();
  return { x, y, width: node.width(), height: node.height() };
}

/**
 * The bounds of the path of the edge; until it has one, as when an end is not mounted yet, the box around both end
 * nodes, so an edge that crosses the viewport between two nodes outside it gets them mounted.
 */
function edgeRect(edge: EdgeModel): Rect | null {
  const bounds = edge.bounds();
  if (bounds) return bounds;
  const source = edge.source();
  const target = edge.target();
  if (!source || !target) return null;
  const a = source.globalPoint();
  const b = target.globalPoint();
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + source.width(), b.x + target.width()) - x,
    height: Math.max(a.y + source.height(), b.y + target.height()) - y,
  };
}

function mountGroup(node: NodeModel) {
  let top = node;
  for (let parent = node.parent(); parent; parent = parent.parent()) top = parent;
  const pending = [top];
  for (let next = pending.pop(); next; next = pending.pop()) {
    next.requestMount();
    pending.push(...next.children());
  }
}
