import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { DemoIconComponent, DemoIconName, DocsKit, media, SCENE_BACKGROUND, withSceneSettings } from '@docs/shared';
import { Vui } from '@vflow/ui';
import {
  Connection,
  createEdge,
  createEdges,
  createNodes,
  DeleteRequest,
  Edge,
  Node,
  provideVflow,
  Vflow,
  withAccessibility,
} from 'ngx-vflow';

/** What a step does, shown by the color of its icon tile. */
type StepKind = 'webhook' | 'condition' | 'alert' | 'tracker' | 'email' | 'helpdesk';

interface StepData {
  title: string;
  kind: StepKind;
  /** The service or kind of step, under the title. */
  service: string;
  icon: DemoIconName;
}

/** Where a step stands in the current run. */
type StepStatus = 'idle' | 'running' | 'done' | 'skipped';

/** Where an edge stands in the current run, read from the steps at its ends. */
type EdgeState = 'idle' | 'running' | 'done' | 'skipped';

/** The color of a kind is the application's own: the parts ship no palette. */
const KIND_COLOR: Record<StepKind, string> = {
  webhook: '[--icon-color:var(--color-amber-500)]',
  condition: '[--icon-color:var(--color-violet-500)]',
  alert: '[--icon-color:var(--color-rose-500)]',
  tracker: '[--icon-color:var(--color-sky-500)]',
  email: '[--icon-color:var(--color-fuchsia-500)]',
  helpdesk: '[--icon-color:var(--color-emerald-500)]',
};

const STATUS_LABEL: Record<StepStatus, string> = {
  idle: 'Waiting',
  running: 'Running',
  done: 'Done',
  skipped: 'Skipped',
};

/** The condition step and the names of its branches: each branch leaves it by an exit of its own. */
const CONDITION = 'priority';
type Branch = 'urgent' | 'normal';
const BRANCH_NAME: Record<Branch, string> = { urgent: 'Urgent', normal: 'Normal' };

/** The tickets that start the runs, one after another, so both branches run. */
const TICKETS: readonly { from: string; priority: Branch }[] = [
  { from: 'mila@shop.io', priority: 'urgent' },
  { from: 'jon@shop.io', priority: 'normal' },
];

const STEP_MS = 900;
/** How long a finished run stays on screen before the next ticket. */
const HOLD_MS = 1800;

@Component({
  selector: 'app-ui-workflow-demo',
  providers: [
    provideVflow(withSceneSettings(), withAccessibility({ nodeLabel: ({ data }: Node<StepData>) => data!().title })),
  ],
  imports: [Vflow, Vui, DocsKit, DemoIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <docs-demo framed role="region" aria-label="Workflow automation demo">
      <!-- The scene is almost four times as wide as it is tall and fits by its width, which leaves a band above and
           below it for the viewport controls. On a phone the frame is as tall as the scene there (0.3 of its width)
           plus those bands. -->
      <div class="h-80 max-sm:h-[calc((100vw-4rem)*0.3+9rem)]">
        <vflow
          #flow
          [nodes]="nodes"
          [edges]="edges()"
          [background]="background"
          [maxZoom]="2"
          (connect)="connect($event)"
          (deleteRequest)="remove($event)"
          (initialized)="flow.fitView({ maxZoom: 1 }); start()">
          <article
            *vNode="let ctx of nodes"
            vuiNode
            class="min-w-48 text-[13px] transition-shadow data-[status=running]:border-vui-accent data-[status=running]:shadow-[0_0_0_3px_color-mix(in_oklab,var(--vui-accent)_30%,transparent)]"
            [attr.data-step]="ctx.node.id"
            [attr.data-status]="statusOf(ctx.node.id)">
            @let data = ctx.data();
            @let status = statusOf(ctx.node.id);
            @if (data.kind === 'condition') {
              <!-- One exit per branch, on opposite sides: the branches part at once and rejoin at the last step. -->
              <span
                vuiHandle
                handleType="source"
                position="top"
                handleId="urgent"
                [vuiHandleConnected]="connected().has(ctx.node.id + '/urgent')"></span>
              <span
                vuiHandle
                handleType="source"
                position="bottom"
                handleId="normal"
                [vuiHandleConnected]="connected().has(ctx.node.id + '/normal')"></span>
            }
            <header vuiNodeHeader class="last:border-b-0">
              <span docsNodeIcon tile [class]="kindColor[data.kind]"><app-demo-icon [name]="data.icon" /></span>
              <!-- A title stays on one line, so every header has the height of the others and the handles on it line
                   up whatever the font: the card grows instead. -->
              <span vuiTitle class="flex flex-col">
                <span class="whitespace-nowrap">{{ data.title }}</span>
                <span vuiMeta>{{ data.service }}</span>
              </span>
              <!-- The status of the step in the current run: a ring, a spinner, a check or a dash. -->
              <!-- A strut puts the status on the first line of the title, as the icon is. -->
              <span class="demo-strut inline-flex min-h-[1lh] flex-none items-center">
                <span
                  role="img"
                  class="box-border flex size-4 flex-none items-center justify-center rounded-full border-[1.5px] border-solid border-vui-line text-white data-[status=done]:border-vui-success data-[status=done]:bg-vui-success data-[status=running]:animate-spin data-[status=running]:border-vui-accent data-[status=running]:border-t-transparent data-[status=skipped]:border-dashed"
                  data-testid="status"
                  [attr.data-status]="status"
                  [attr.aria-label]="statusLabel[status]">
                  @if (status === 'done') {
                    <svg
                      aria-hidden="true"
                      width="10"
                      height="10"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round">
                      <path d="M3 8.5l3 3 7-7" />
                    </svg>
                  }
                </span>
              </span>
              @if (ctx.node.id !== 'ticket') {
                <span
                  vuiHandle
                  handleType="target"
                  position="left"
                  [vuiHandleConnected]="connected().has(ctx.node.id)"></span>
              }
              @if (data.kind !== 'condition' && data.kind !== 'helpdesk') {
                <span
                  vuiHandle
                  handleType="source"
                  position="right"
                  [vuiHandleConnected]="connected().has(ctx.node.id + '/')"></span>
              }
            </header>
            @if (data.kind === 'webhook') {
              <!-- The payload of the ticket that started the current run. -->
              <div class="p-vui-2">
                <code
                  class="block rounded-vui-control bg-vui-surface-muted px-vui-2 py-vui-1 font-mono text-xs text-vui-muted"
                  >{{ ticket().from }} · <b class="text-vui-foreground">{{ branchName[ticket().priority] }}</b></code
                >
              </div>
            }
          </article>
          <ng-template let-ctx vEdge>
            @let state = edgeState(ctx.edge);
            <svg:g>
              <!-- The run is the application's own state, drawn by utilities keyed on its attribute; a selected edge
                   keeps the library color. -->
              <svg:path
                vuiEdge
                class="data-[state=done]:not-[[data-v-selected]_*]:stroke-vui-success data-[state=running]:not-[[data-v-selected]_*]:stroke-vui-success data-[state=skipped]:opacity-45 data-[state=idle]:stroke-1 data-[state=skipped]:stroke-1"
                [attr.stroke-dasharray]="state === 'running' ? '6 6' : state === 'skipped' ? '4 4' : null"
                [attr.data-state]="state">
                @if (state === 'running') {
                  <svg:animate attributeName="stroke-dashoffset" values="12;0" dur="0.6s" repeatCount="indefinite" />
                }
              </svg:path>
            </svg:g>
            <!-- A branch is named on its edge; on the branch the ticket did not take only the text fades. -->
            @if (ctx.data()?.label; as label) {
              <span
                *vEdgeLabel
                vuiEdgeLabel
                class="data-[state=skipped]:text-vui-muted"
                [attr.data-label]="label"
                [attr.data-state]="state"
                >{{ label }}</span
              >
            }
          </ng-template>
          <vui-controls vPanel="bottom-left" />
        </vflow>
      </div>
    </docs-demo>
  `,
})
export class WorkflowDemoComponent {
  protected readonly background = SCENE_BACKGROUND;
  protected readonly kindColor = KIND_COLOR;
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly branchName = BRANCH_NAME;

  // Columns 240 apart, wide enough for the turns of a step edge. A diamond: the urgent branch above has two steps, the
  // normal one below has one, and both rejoin at the last step, on the header line of the trigger.
  protected readonly nodes = createNodes<StepData>([
    step('ticket', { x: 0, y: 120 }, 'Ticket opened', 'webhook', 'Webhook', 'bolt'),
    step(CONDITION, { x: 240, y: 120 }, 'Which priority?', 'condition', 'Condition', 'branch'),
    step('page', { x: 480, y: 0 }, 'Page on-call', 'alert', 'Alert', 'bell'),
    step('incident', { x: 720, y: 0 }, 'Open incident', 'tracker', 'Tracker', 'flag'),
    step('reply', { x: 480, y: 240 }, 'Send auto-reply', 'email', 'Email', 'mail'),
    step('close', { x: 960, y: 120 }, 'Close ticket', 'helpdesk', 'Helpdesk', 'check'),
  ]);
  protected readonly edges = signal<Edge[]>(
    createEdges([
      wire('ticket', CONDITION),
      wire(CONDITION, 'page', 'urgent'),
      wire('page', 'incident'),
      wire(CONDITION, 'reply', 'normal'),
      wire('incident', 'close'),
      wire('reply', 'close'),
    ]),
  );

  /** `${target}` and `${source}/${sourceHandle}` of every edge, for the filled ports. */
  protected readonly connected = computed(
    () => new Set(this.edges().flatMap((edge) => [edge.target, `${edge.source}/${edge.sourceHandle ?? ''}`])),
  );

  /** How many runs have started; the ticket of a run alternates. */
  protected readonly run = signal(0);
  protected readonly ticket = computed(() => TICKETS[this.run() % TICKETS.length]);
  protected readonly status = signal<ReadonlyMap<string, StepStatus>>(new Map());

  private route = plan([], 'urgent');
  private step = 0;
  private timer?: ReturnType<typeof setTimeout>;
  /** Under reduced motion the demo does not run: it shows the finished run of the first ticket. */
  private still = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Runs start by themselves once the flow is on screen, unless the reader asked for less motion. */
  protected start() {
    this.still = media('(prefers-reduced-motion: reduce)');
    if (this.still) this.finish();
    else this.tick();
  }

  protected statusOf(id: string): StepStatus {
    return this.status().get(id) ?? 'idle';
  }

  protected edgeState(edge: Edge): EdgeState {
    const from = this.statusOf(edge.source);
    const to = this.statusOf(edge.target);
    if (from === 'skipped' || to === 'skipped' || (from === 'done' && !taken(edge, this.ticket().priority))) {
      return 'skipped';
    }
    return from === 'done' && (to === 'running' || to === 'done') ? to : 'idle';
  }

  /** A new edge is part of the next run: the run follows the edges. */
  protected connect(connection: Connection) {
    this.edges.update((edges) => [
      ...edges,
      createEdge({ ...connection, id: crypto.randomUUID(), curve: 'smooth-step' }),
    ]);
    if (this.still) this.finish();
  }

  /** Delete removes selected edges; the steps stay. */
  protected remove({ edgeIds }: DeleteRequest) {
    this.edges.update((edges) => edges.filter((edge) => !edgeIds.includes(edge.id)));
    if (this.still) this.finish();
  }

  /** The finished run of the current ticket, at once: what the reader sees under reduced motion. */
  private finish() {
    const { reached } = plan(this.edges(), this.ticket().priority);
    this.status.set(new Map(this.nodes.map((node) => [node.id, reached.has(node.id) ? 'done' : 'skipped'])));
  }

  /**
   * One step of the run: the steps of the previous level are done, those of the next one run. Once the condition is
   * done, every step the run will not reach is skipped. A finished run holds, then the next ticket starts.
   */
  private tick() {
    if (this.step > this.route.levels.length) {
      this.run.update((run) => run + 1);
      this.step = 0;
    }
    if (this.step === 0) this.route = plan(this.edges(), this.ticket().priority);
    const { levels, reached } = this.route;
    const step = this.step++;

    this.status.update((previous) => {
      const next = new Map(step === 0 ? [] : previous);
      for (const id of levels[step - 1] ?? []) next.set(id, 'done');
      for (const id of levels[step] ?? []) next.set(id, 'running');
      if (levels[step - 1]?.includes(CONDITION)) {
        for (const node of this.nodes) if (!reached.has(node.id)) next.set(node.id, 'skipped');
      }
      return next;
    });
    this.timer = setTimeout(() => this.tick(), step === levels.length ? HOLD_MS : STEP_MS);
  }
}

/** Whether an edge is on the branch the ticket takes: only the exits of the condition choose. */
function taken(edge: Edge, branch: Branch) {
  return edge.source !== CONDITION || edge.sourceHandle === branch;
}

/** The steps a ticket reaches, level by level from the trigger along the edges it takes. */
function plan(edges: Edge[], branch: Branch) {
  const levels = [['ticket']];
  const reached = new Set(levels[0]);
  for (;;) {
    const next = new Set<string>();
    for (const edge of edges) {
      if (levels.at(-1)!.includes(edge.source) && taken(edge, branch) && !reached.has(edge.target))
        next.add(edge.target);
    }
    if (!next.size) return { levels, reached };
    next.forEach((id) => reached.add(id));
    levels.push([...next]);
  }
}

function step(
  id: string,
  point: { x: number; y: number },
  title: string,
  kind: StepKind,
  service: string,
  icon: DemoIconName,
) {
  return { id, point, data: { title, kind, service, icon } };
}

function wire(source: string, target: string, branch?: Branch) {
  return {
    id: `${source}-${target}`,
    source,
    target,
    sourceHandle: branch,
    curve: 'smooth-step' as const,
    data: branch ? { label: BRANCH_NAME[branch] } : undefined,
  };
}
