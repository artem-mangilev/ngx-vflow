import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, Injector, signal, untracked } from '@angular/core';
import { VFLOW_INITIALIZATION_GATE, VflowInitializationGate } from '../interfaces/initialization-gate.interface';
import { FlowEntitiesService } from './flow-entities.service';
import { FlowSettingsService } from './flow-settings.service';
import { extendedComputed } from '../utils/signals/extended-computed';

@Injectable()
export class FlowRenderingService {
  private entities = inject(FlowEntitiesService);
  private settings = inject(FlowSettingsService);
  private injector = inject(Injector);

  /**
   * The first layout is complete: the flow has a size, and every node has its size and handle positions. Once true
   * it stays true and stops tracking the graph.
   */
  public measured = extendedComputed<boolean>(
    (measured) =>
      measured ||
      (this.settings.computedFlowWidth() > 0 &&
        this.settings.computedFlowHeight() > 0 &&
        // Under virtualization the nodes to paint first are known once culling has placed them against the viewport.
        (!this.settings.virtualization() || this.cullingSynced()) &&
        // A node without a layout box (display: none) is never measured and must not keep the flow hidden; an
        // unmounted node has no view yet.
        this.entities.nodes().every((node) => node.isReady() || !node.hasBox() || !node.mounted())),
  );

  /** Viewport culling has placed every node against a viewport of non-zero size at least once. */
  public readonly cullingSynced = signal(false);

  /**
   * How many nodes have had their view requested. The lists of mounted nodes and edges follow this one signal: a
   * read of the request of every node would make each mount cost the whole graph.
   */
  public readonly mounts = signal(0);

  /** The gate on the flow element has let the flow paint, or there is no gate; `null` until the flow is measured. */
  private readonly gateOpen = signal<boolean | null>(null);
  private readonly openGate = () => this.gateOpen.set(true);

  /**
   * The flow is measured and the initialization gate on its element, if any, has let it paint: the graph may be
   * painted and `initialized` emitted. Once true it stays true.
   */
  public flowInitialized = extendedComputed<boolean>(
    (initialized) => initialized || (this.measured() && this.gateOpen() === true),
  );

  /** The gate on the flow element, `null` without one; `undefined` until the element is built. */
  private readonly gate = signal<VflowInitializationGate | null | undefined>(undefined);

  /**
   * A gate is told when every node is measured, as a layout needs every size, so under virtualization a flow with a
   * gate mounts every node instead of the ones the viewport reaches.
   */
  public readonly mountsEveryNode = computed(() => !!this.gate());

  constructor() {
    // The gate is a directive on the flow element, resolved once the element is built, not while the flow is.
    effect(() => untracked(() => this.gate.set(this.injector.get(VFLOW_INITIALIZATION_GATE, null, { self: true }))));
    // It is told once that the flow is measured and opens when the promise it returns settles.
    effect(() => {
      const gate = this.gate();
      if (gate === undefined || !this.measured() || untracked(this.gateOpen) !== null) return;
      untracked(() => {
        this.gateOpen.set(gate === null);
        gate?.onMeasured().then(this.openGate, this.openGate);
      });
    });
  }

  /**
   * False in a DOM that never lays out, such as jsdom and happy-dom, where nothing is ever measured. The flow
   * then hides nothing: the `v-no-layout` class of its host disables the `data-v-pending` rule. True in a server
   * render, which measures nothing either: what it renders is laid out later, in a browser. Read once: the check
   * forces a layout.
   */
  public readonly hasLayout = domHasLayout(inject(DOCUMENT));

  /**
   * The elements the flow renders into, registered by the flow component once its view exists: the root, the pane
   * (the target of viewport gestures and the origin of flow coordinates) and the viewport (the element that carries
   * the zoom transform). `null` before that, and for a node rendered outside of a flow, as in a unit test.
   */
  public readonly root = signal<HTMLElement | null>(null);
  public readonly pane = signal<HTMLElement | null>(null);
  public readonly viewport = signal<HTMLElement | null>(null);
}

/**
 * A DOM without layout gives the window a size and the root element none. The window of a server render has no
 * size: its HTML is laid out by the browser that receives it, so the flow waits for the first layout there too.
 */
function domHasLayout(document: Document): boolean {
  const view = document.defaultView;

  return !view || !view.innerWidth || document.documentElement.clientWidth > 0;
}
