import { ChangeDetectionStrategy, Component, computed, forwardRef, signal, viewChild } from '@angular/core';
import { DocsKit, SCENE_BACKGROUND, withSceneSettings } from '@docs/shared';
import { avoidNodesCurve } from '@vflow/routing';
import { Vui } from '@vflow/ui';
import {
  addEdges,
  Connection,
  ConnectionSettings,
  createEdge,
  createEdges,
  createNodes,
  DeleteRequest,
  Edge,
  Node,
  NodeDragEvent,
  Point,
  provideVflow,
  removeElements,
  StaticEdge,
  Vflow,
  VflowComponent,
  withAccessibility,
  withCurves,
} from 'ngx-vflow';
import {
  DropTarget,
  MetricNodeComponent,
  NoteNodeComponent,
  PersonNodeComponent,
  TeamBoard,
  TeamNodeComponent,
} from './relationship-nodes';

interface Relation {
  label?: string;
  /** A relation without a direction, drawn without an arrowhead. */
  mutual?: boolean;
  /** A link of content to a team rather than a relation between people. */
  link?: boolean;
}

/** The name a screen reader gives a card, by the kind of the card. */
function cardLabel(node: Node): string {
  const data = node.data!() as { title?: string; name?: string };
  if (node.component === TeamNodeComponent) return `${data.title} team`;
  if (node.component === PersonNodeComponent) return data.name!;
  if (node.component === MetricNodeComponent) return 'Deploys per week metric';
  return 'Note';
}

/** Room a dropped person keeps from the team border, the team header and other members. */
const LAYOUT = { inset: 16, header: 52, gap: 16, step: 8 };

/**
 * Nested, resizable groups with their own connections; people move between teams by drag and drop and connect by
 * dragging from one card to another; floating edges meet every card on the side facing the other end.
 */
@Component({
  selector: 'app-ui-relationships-demo',
  imports: [Vflow, Vui, DocsKit],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Node components inject the map from here: they are created inside the flow, under this component.
  providers: [
    // Edges route around the cards between their ends, so a person moved between teams never hides one.
    provideVflow(
      withSceneSettings(),
      withCurves({ avoid: avoidNodesCurve }),
      withAccessibility({ nodeLabel: cardLabel }),
    ),
    { provide: TeamBoard, useExisting: forwardRef(() => RelationshipsDemoComponent) },
  ],
  host: { class: 'block' },
  template: `
    <docs-demo framed role="region" aria-label="Relationships and metrics map demo">
      <!-- The scene fits by its width; the height leaves a band below the metric for the viewport controls. On a
           phone the frame is as tall as the scene there (0.9 of its width) plus that band above and below. -->
      <div class="h-190 max-sm:h-[calc((100vw-4rem)*0.9+9rem)]">
        <vflow
          [nodes]="nodes"
          [edges]="edges()"
          [background]="background"
          [connection]="connection"
          [parentsBelowEdges]="true"
          (connect)="connect($event)"
          (deleteRequest)="remove($event)"
          (nodeDragStart)="dragStart($event)"
          (nodeDrag)="drag($event)"
          (nodeDragEnd)="dragEnd($event)"
          (initialized)="flow().fitView({ maxZoom: 1 })">
          <ng-template let-ctx vEdge>
            <svg:g>
              <!-- A link of content to a team is dashed. -->
              <svg:path vuiEdge [attr.stroke-dasharray]="ctx.data()?.link ? '4 4' : null" />
            </svg:g>
            @if (ctx.data()?.label; as label) {
              <span *vEdgeLabel vuiEdgeLabel>{{ label }}</span>
            }
          </ng-template>
          <ng-template vConnection>
            <svg:path vuiConnection stroke-dasharray="4 4" />
          </ng-template>
          <vui-controls vPanel="bottom-left" />
        </vflow>
      </div>
    </docs-demo>
  `,
})
export class RelationshipsDemoComponent implements TeamBoard {
  protected readonly flow = viewChild.required(VflowComponent);
  protected readonly background = SCENE_BACKGROUND;
  /** Every kind of node is its own component; the demo tells them apart by `component`, not by data. */
  protected readonly nodes = createNodes([
    // Platform has room for one more person beside Ana; its bottom inset keeps the metric link clear of Infra.
    team('platform', { x: 0, y: 0 }, 532, 558, 'Platform'),
    // A team inside a team: its point is relative to Platform, and it stays inside it like any child. Two people fill
    // it, with room between them for the label of their relation.
    team('infra', { x: 16, y: 284 }, 500, 234, 'Infra', 'platform'),
    // One column, two people: full. The gap to Platform fits the label of the edge between the teams.
    team('growth', { x: 692, y: 0 }, 202, 558, 'Growth'),
    person('ana', { x: 16, y: 52 }, 'platform', 'Ana Lima', 'Lead', 'AL', '#2563eb', 14),
    person('ben', { x: 16, y: 52 }, 'infra', 'Ben Osei', 'Engineer', 'BO', '#047857', 9),
    person('eli', { x: 314, y: 52 }, 'infra', 'Eli Park', 'SRE', 'EP', '#4d7c0f', 5),
    person('chi', { x: 16, y: 52 }, 'growth', 'Chi Nguyen', 'Engineer', 'CN', '#c2410c', 6),
    person('dea', { x: 16, y: 280 }, 'growth', 'Dea Rossi', 'Analyst', 'DR', '#7e22ce', 11),
    {
      id: 'deploys',
      point: { x: 0, y: 606 },
      component: MetricNodeComponent,
      data: {
        title: 'Deploys / week',
        value: '14',
        delta: '+27% in 6 weeks',
        series: [30, 45, 40, 60, 55, 80, 100],
      },
    },
    {
      id: 'note',
      point: { x: 692, y: 606 },
      component: NoteNodeComponent,
      data: { text: 'Q3 focus: fewer handoffs between the two teams.' },
    },
  ]);
  protected readonly edges = signal<Edge<Relation>[]>(
    createEdges([
      // A connection between the two groups themselves.
      relation('platform-growth', 'platform', 'growth', { label: '3 shared services' }),
      relation('platform-deploys', 'platform', 'deploys', { link: true }),
      relation('ana-ben', 'ana', 'ben', { label: 'reviews' }),
      relation('ben-eli', 'ben', 'eli', { label: 'pairs with', mutual: true }),
      relation('ana-chi', 'ana', 'chi', { label: 'mentors' }),
      relation('chi-dea', 'chi', 'dea', { label: 'reviews' }),
    ]),
  );

  /** People connect to people once, in either direction. */
  protected readonly connection: ConnectionSettings = {
    validator: ({ source: { node: a }, target: { node: b } }) =>
      a.component === PersonNodeComponent &&
      b.component === PersonNodeComponent &&
      !this.edges().some(
        (edge) => (edge.source === a.id && edge.target === b.id) || (edge.source === b.id && edge.target === a.id),
      ),
  };

  /** The team under the dragged person, and whether it has room; the drop lands there. */
  readonly dropTarget = signal<DropTarget | null>(null);

  /** Head count of every team, nested teams included: membership is `parentId`, so it follows every move. */
  readonly members = computed(() => {
    const counts = new Map<string, number>();
    for (const node of this.nodes) {
      if (node.component !== PersonNodeComponent) continue;
      for (let id = node.parentId(); id; id = this.node(id).parentId()) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return counts;
  });

  /** Where each dragged person came from, to return there when the drop has no room. */
  private origins = new Map<string, { parentId: string; point: Point }>();

  protected connect(connection: Connection) {
    const edge = createEdge(relation(crypto.randomUUID(), connection.source, connection.target, { label: 'reviews' }));
    this.edges.update((edges) => addEdges([edge], { nodes: this.nodes, edges }));
  }

  /** Delete removes the selected connections; people and teams stay. */
  protected remove({ edgeIds }: DeleteRequest) {
    this.edges.set(removeElements({ edgeIds }, { nodes: this.nodes, edges: this.edges() }).edges);
  }

  /** A person may leave its team while dragged; the drop decides the new team. */
  protected dragStart({ nodes }: NodeDragEvent) {
    for (const node of this.movedPeople(nodes)) {
      this.origins.set(node.id, { parentId: node.parentId()!, point: node.point() });
      node.extent.set(null);
    }
  }

  protected drag({ node }: NodeDragEvent) {
    if (!this.isPerson(node.id)) return this.dropTarget.set(null);
    const team = this.teamUnder(node.id) ?? this.node(node.id).parentId()!;
    this.dropTarget.set({ team, state: this.landing(node.id, team) ? 'ok' : 'full' });
  }

  /** Moves each dropped person to a free spot of the team under its center; without room, back where it was. */
  protected dragEnd({ nodes }: NodeDragEvent) {
    for (const node of this.movedPeople(nodes)) {
      const origin = this.origins.get(node.id)!;
      const team = this.teamUnder(node.id) ?? origin.parentId;
      const spot = this.landing(node.id, team);
      node.parentId.set(spot ? team : origin.parentId);
      node.point.set(spot ?? origin.point);
      node.extent.set('parent');
    }
    this.origins.clear();
    this.dropTarget.set(null);
  }

  /** The free spot of a team nearest to where the person is, clear of the header, the border and other members. */
  private landing(id: string, teamId: string): Point | null {
    const flow = this.flow();
    const box = flow.getNodeRect(teamId)!;
    const rect = flow.getNodeRect(id)!;
    const others = this.nodes
      .filter((node) => node.id !== id && node.parentId() === teamId)
      .map((node) => flow.getNodeRect(node.id))
      .filter((other) => !!other)
      .map((other) => ({ ...other, x: other.x - box.x, y: other.y - box.y }));
    const min = { x: LAYOUT.inset, y: LAYOUT.header };
    const max = { x: box.width - rect.width - LAYOUT.inset, y: box.height - rect.height - LAYOUT.inset };
    const wanted = { x: rect.x - box.x, y: rect.y - box.y };
    const free = (x: number, y: number) =>
      others.every(
        (other) =>
          x + rect.width + LAYOUT.gap <= other.x ||
          other.x + other.width + LAYOUT.gap <= x ||
          y + rect.height + LAYOUT.gap <= other.y ||
          other.y + other.height + LAYOUT.gap <= y,
      );
    // A grid over the team, plus the spots right next to each member, so a gap exactly one card wide is found too.
    const axis = (from: number, to: number, near: number[]) => {
      const values = new Set([from, to, ...near]);
      for (let value = from; value <= to; value += LAYOUT.step) values.add(value);
      return [...values].filter((value) => value >= from && value <= to);
    };
    const xs = axis(
      min.x,
      max.x,
      others.flatMap((o) => [o.x + o.width + LAYOUT.gap, o.x - rect.width - LAYOUT.gap]),
    );
    const ys = axis(
      min.y,
      max.y,
      others.flatMap((o) => [o.y + o.height + LAYOUT.gap, o.y - rect.height - LAYOUT.gap]),
    );
    let best: Point | null = null;
    let distance = Infinity;
    for (const y of ys) {
      for (const x of xs) {
        const d = Math.hypot(x - wanted.x, y - wanted.y);
        if (d < distance && free(x, y)) {
          best = { x, y };
          distance = d;
        }
      }
    }
    return best;
  }

  private teamUnder(id: string) {
    const flow = this.flow();
    const rect = flow.getNodeRect(id)!;
    const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    // Selection elevates a node, so the topmost team is not always the innermost one: compare depths instead.
    return flow
      .getNodesAtPoint(center)
      .map(({ node }) => node.id)
      .filter((nodeId) => this.node(nodeId).component === TeamNodeComponent)
      .sort((a, b) => this.depth(b) - this.depth(a))[0];
  }

  private depth(id: string): number {
    const parentId = this.node(id).parentId();
    return parentId ? this.depth(parentId) + 1 : 0;
  }

  private node(id: string) {
    return this.nodes.find((node) => node.id === id)!;
  }

  private isPerson(id: string) {
    return this.node(id)?.component === PersonNodeComponent;
  }

  private movedPeople(nodes: { id: string }[]) {
    return nodes.filter((node) => this.isPerson(node.id)).map((node) => this.node(node.id));
  }
}

function team(
  id: string,
  point: { x: number; y: number },
  width: number,
  height: number,
  title: string,
  parentId?: string,
) {
  return {
    id,
    point,
    width,
    height,
    parentId,
    component: TeamNodeComponent,
    data: { title },
  };
}

function person(
  id: string,
  point: { x: number; y: number },
  parentId: string,
  name: string,
  role: string,
  initials: string,
  color: string,
  reviews: number,
) {
  return {
    id,
    point,
    parentId,
    component: PersonNodeComponent,
    data: { name, role, initials, color, reviews },
  };
}

/** Floating edges: every end meets its node on the side facing the other end. */
function relation(id: string, source: string, target: string, data: Relation): StaticEdge<Relation> {
  return {
    id,
    source,
    target,
    curve: 'avoid',
    markers: data.mutual || data.link ? {} : { end: {} },
    data,
  };
}
