import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocsKit } from '@docs/shared';
import { EntitiesDemoComponent } from '../../examples/applications/erd-schema-mapping/entities-demo.component';
import { PipelineDemoComponent } from '../../examples/applications/pipeline/pipeline-demo.component';
import { RelationshipsDemoComponent } from '../../examples/applications/relationships-map/relationships-demo.component';
import { WorkflowDemoComponent } from '../../examples/applications/workflow/workflow-demo.component';

const APPLICATIONS = [
  { id: 'workflow', title: 'Workflow', route: '/examples/applications/workflow' },
  { id: 'pipeline', title: 'Image pipeline', route: '/examples/applications/pipeline' },
  { id: 'erd', title: 'ERD and schema mapping', route: '/examples/applications/erd-schema-mapping' },
  { id: 'relationships', title: 'Relationships map', route: '/examples/applications/relationships-map' },
] as const;

/** The Applications examples one at a time; only the shown one is created, so the post holds a single flow. */
@Component({
  selector: 'app-applications-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DocsKit,
    RouterLink,
    WorkflowDemoComponent,
    PipelineDemoComponent,
    EntitiesDemoComponent,
    RelationshipsDemoComponent,
  ],
  host: { class: 'block', role: 'region', 'aria-roledescription': 'carousel', 'aria-label': 'Applications' },
  template: `
    <div class="mb-3 flex items-center gap-2">
      <button docsButton icon type="button" aria-label="Previous example" (click)="step(-1)">‹</button>
      <button docsButton icon type="button" aria-label="Next example" (click)="step(1)">›</button>
      <span class="text-sm font-medium" aria-live="polite">
        {{ current().title }} <span class="text-vui-muted">· {{ index() + 1 }} of {{ applications.length }}</span>
      </span>
      <a class="ml-auto text-sm" [routerLink]="current().route">Open the example →</a>
    </div>

    @switch (current().id) {
      @case ('workflow') {
        <app-ui-workflow-demo />
      }
      @case ('pipeline') {
        <app-ui-pipeline-demo />
      }
      @case ('erd') {
        <app-ui-entities-demo />
      }
      @case ('relationships') {
        <app-ui-relationships-demo />
      }
    }
  `,
})
export class ApplicationsCarouselComponent {
  protected readonly applications = APPLICATIONS;
  protected readonly index = signal(0);
  protected readonly current = computed(() => APPLICATIONS[this.index()]);

  protected step(delta: number) {
    this.index.update((i) => (i + delta + APPLICATIONS.length) % APPLICATIONS.length);
  }
}
