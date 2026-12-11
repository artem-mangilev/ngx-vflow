import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { VflowComponent } from './components/vflow/vflow.component';
import { createNode } from './interfaces/node.interface';
import { VflowNodeTemplateDirective } from './public-directives/template.directive';

// The recipe of the Lazy loading page: without virtualization, `@defer (on viewport)` in a template node waits for the
// flow viewport, because the flow root clips its content and IntersectionObserver honors that clip.
@Component({
  template: `<vflow style="display: block; width: 400px; height: 300px" [nodes]="nodes">
    <ng-template let-ctx vNode>
      @defer (on viewport) {
        <span class="loaded">{{ ctx.node.id }}</span>
      } @placeholder {
        <div style="width: 100%; height: 100%"></div>
      }
    </ng-template>
  </vflow>`,
  imports: [VflowComponent, VflowNodeTemplateDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class DeferHostComponent {
  readonly flow = viewChild.required(VflowComponent);
  readonly nodes = [
    createNode({ id: 'near', point: { x: 10, y: 10 }, width: 80, height: 40 }),
    // Below the flow but inside the browser window, so only the clip of the flow keeps it out of view.
    createNode({ id: 'far', point: { x: 10, y: 320 }, width: 80, height: 40 }),
  ];
}

describe('@defer (on viewport) in a template node', () => {
  it('loads the content of a node once it is panned into the flow viewport', async () => {
    const fixture = TestBed.createComponent(DeferHostComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const loaded = () =>
      Array.from(fixture.nativeElement.querySelectorAll('.loaded')).map((el) => (el as HTMLElement).textContent);

    await expect.poll(loaded).toEqual(['near']);

    await fixture.componentInstance.flow().setViewport({ x: 0, y: -300, zoom: 1 });

    await expect.poll(loaded).toEqual(['near', 'far']);
  });
});
