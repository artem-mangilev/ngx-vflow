import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { VflowComponent } from '../components/vflow/vflow.component';
import { Node, createNodes } from '../interfaces/node.interface';
import { createEdges } from '../interfaces/edge.interface';
import { VflowEdgeTemplateDirective, VflowNodeTemplateDirective } from './template.directive';
import { whenInitialized } from '../components/vflow/initialized.testing';

type Group = { kind: 'group'; title: string };
type Task = { kind: 'task'; title: string };
type Data = Group | Task;
type Link = { kind: 'flow' | 'plain' };

const isGroup = (data: Data): data is Group => data.kind === 'group';

@Component({
  template: `<vflow style="width: 600px; height: 400px" [nodes]="nodes()" [edges]="edges">
    <!-- The fallback comes first: a template with a passing when wins wherever it is declared. -->
    @if (fallback()) {
      <div *vNode="let ctx of nodes()" class="task">{{ ctx.data().title }}</div>
    }
    <div *vNode="let ctx of nodes(); when: isGroup" class="group">{{ ctx.data().title }}</div>

    <svg:path *vEdge="let ctx; when: isFlow" class="flow" [attr.d]="ctx.path()" />
    <svg:path *vEdge="let ctx" class="plain" [attr.d]="ctx.path()" />
  </vflow>`,
  imports: [VflowComponent, VflowNodeTemplateDirective, VflowEdgeTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HostComponent {
  isGroup = isGroup;
  isFlow = (data: Link) => data.kind === 'flow';
  fallback = signal(true);
  nodes = signal<Node<Data>[]>(
    createNodes<Data>([
      { id: 'g', point: { x: 0, y: 0 }, data: { kind: 'group', title: 'Group' } },
      { id: 't', point: { x: 300, y: 0 }, data: { kind: 'task', title: 'Task' } },
    ]),
  );
  edges = createEdges<Link>([
    { id: 'flow', source: 'g', target: 't', data: { kind: 'flow' } },
    { id: 'plain', source: 't', target: 'g', data: { kind: 'plain' } },
  ]);
}

describe('Node and edge templates with when', () => {
  let fixture: ComponentFixture<HostComponent>;
  let root: HTMLElement;

  async function update() {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    root = fixture.nativeElement;
    fixture.detectChanges();
    const flow = fixture.debugElement.query(By.directive(VflowComponent)).componentInstance as VflowComponent;
    await whenInitialized(flow);
    await update();
  });

  it('draws a node with the template whose when passes, and the others with the template without when', () => {
    expect(root.querySelector('div[node] .group')?.textContent).toBe('Group');
    expect(root.querySelector('div[node] .task')?.textContent).toBe('Task');
  });

  it('switches the template when the data changes', async () => {
    const [group] = fixture.componentInstance.nodes();
    group.data!.set({ kind: 'task', title: 'Group' });
    await update();

    expect(root.querySelectorAll('div[node] .task').length).toBe(2);
    expect(root.querySelector('div[node] .group')).toBeNull();
  });

  it('renders a node no template picks empty', async () => {
    fixture.componentInstance.fallback.set(false);
    await update();

    expect(root.querySelector('div[node] .group')?.textContent).toBe('Group');
    expect(root.querySelector('div[node] .task')).toBeNull();
    expect(root.querySelectorAll('div[node]').length).toBe(2);
  });

  it('draws an edge with the template whose when passes, and the others with the template without when', () => {
    expect(root.querySelectorAll('svg[edge] path.flow').length).toBe(1);
    expect(root.querySelectorAll('svg[edge] path.plain').length).toBe(1);
  });
});
