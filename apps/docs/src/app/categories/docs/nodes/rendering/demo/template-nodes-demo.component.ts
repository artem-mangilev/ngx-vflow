import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocsPresentations } from '@docs/shared';
import { Vui } from '@vflow/ui';
import { Vflow, createEdges, createNodes } from 'ngx-vflow';

/** The application's own fields live in `data`; `kind` tells the flow which template draws the node. */
type ServiceData = { kind: 'service'; name: string; runtime: string; requests: string };
type QueueData = { kind: 'queue'; name: string; waiting: number };

@Component({
  template: `<vflow #flow [nodes]="nodes" [edges]="edges" (initialized)="flow.fitView({ maxZoom: 1 })">
    <!-- One template per kind: when picks it and narrows ctx.data() to its type. -->
    <article *vNode="let ctx of nodes; when: isQueue" vuiNode class="text-[13px]">
      <div vuiRow>
        <span vuiTitle>{{ ctx.data().name }}</span>
        <span vuiMeta>{{ ctx.data().waiting }} waiting</span>
      </div>
      <span vuiHandle handleType="target" position="left"></span>
      <span vuiHandle handleType="source" position="right"></span>
    </article>

    <article *vNode="let ctx of nodes; when: isService" vuiNode class="w-48 text-[13px]">
      <header vuiNodeHeader>
        <span vuiTitle>{{ ctx.data().name }}</span>
        <span vuiMeta>{{ ctx.data().runtime }}</span>
      </header>
      <div vuiRow>
        <span vuiMeta>Requests</span>
        <span class="ms-auto tabular-nums">{{ ctx.data().requests }}</span>
      </div>
      <span vuiHandle handleType="target" position="left"></span>
      <span vuiHandle handleType="source" position="right"></span>
    </article>

    <svg:g *vEdge="let ctx" docsEdge [ctx]="ctx" />
  </vflow>`,
  host: { class: 'block size-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsPresentations, Vflow, Vui],
})
export class TemplateNodesDemoComponent {
  protected readonly isService = (data: ServiceData | QueueData): data is ServiceData => data.kind === 'service';
  protected readonly isQueue = (data: ServiceData | QueueData): data is QueueData => data.kind === 'queue';

  protected readonly nodes = createNodes<ServiceData | QueueData>([
    {
      id: 'gateway',
      point: { x: 0, y: 0 },
      data: { kind: 'service', name: 'API gateway', runtime: 'Node 22', requests: '1.2k / min' },
    },
    {
      id: 'events',
      point: { x: 260, y: 110 },
      data: { kind: 'queue', name: 'order-events', waiting: 12 },
    },
    {
      id: 'billing',
      point: { x: 500, y: 0 },
      data: { kind: 'service', name: 'Billing', runtime: 'Go 1.24', requests: '310 / min' },
    },
  ]);

  protected readonly edges = createEdges([
    { id: 'gateway-events', source: 'gateway', target: 'events' },
    { id: 'events-billing', source: 'events', target: 'billing' },
  ]);
}
