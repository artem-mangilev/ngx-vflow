import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { VflowComponent } from 'ngx-vflow';
import { VuiToolbar } from './overlay.directive';

export interface VuiControlsLabels {
  group: string;
  zoomIn: string;
  zoomOut: string;
  fitView: string;
}

const LABELS: VuiControlsLabels = {
  group: 'Viewport controls',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fitView: 'Fit view',
};

/**
 * Viewport controls: zoom in, zoom out and fit view for the flow they are placed in, plus a slot for your own buttons.
 * Put them inside `vflow`: they drive that flow and are positioned against it. The surface is `vuiToolbar`'s. Every
 * button child, built-in or projected, is a square icon button without a fill at rest; give a projected one an
 * accessible name. Zoom respects the flow's `minZoom`/`maxZoom`: at a limit its button is `aria-disabled`, not
 * `disabled`, so it keeps the keyboard focus it was pressed with. Positioning is yours.
 */
@Component({
  selector: 'vui-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [VuiToolbar],
  host: {
    class: `vui-controls
      [&>button]:inline-flex [&>button]:items-center [&>button]:justify-center [&>button]:size-vui-7
      [&>button]:rounded-vui-control [&>button]:border-0 [&>button]:bg-transparent [&>button]:text-vui-muted
      [&>button]:cursor-pointer [&>button]:transition-colors
      [&>button:not(:disabled,[aria-disabled=true]):hover]:bg-vui-surface-muted
      [&>button:not(:disabled,[aria-disabled=true]):hover]:text-vui-foreground
      [&>button:not(:disabled,[aria-disabled=true]):active]:bg-[color-mix(in_oklab,var(--vui-surface-muted),var(--vui-foreground)_12%)]
      [&>button:is(:disabled,[aria-disabled=true])]:opacity-40
      [&>button:is(:disabled,[aria-disabled=true])]:cursor-not-allowed
      [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-offset-2 [&>button:focus-visible]:outline-vui-accent
      forced-colors:[&>button]:border forced-colors:[&>button]:border-[ButtonText]`,
    role: 'group',
    '[attr.aria-label]': 'text().group',
  },
  template: `
    <button
      type="button"
      [attr.aria-label]="text().zoomIn"
      [attr.aria-disabled]="canZoomIn() ? null : true"
      (click)="canZoomIn() && flow.zoomIn()">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round">
        <path d="M8 3v10M3 8h10" />
      </svg>
    </button>
    <button
      type="button"
      [attr.aria-label]="text().zoomOut"
      [attr.aria-disabled]="canZoomOut() ? null : true"
      (click)="canZoomOut() && flow.zoomOut()">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round">
        <path d="M3 8h10" />
      </svg>
    </button>
    <button type="button" [attr.aria-label]="text().fitView" (click)="flow.fitView()">
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round">
        <path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" />
      </svg>
    </button>
    <ng-content />
  `,
})
export class VuiControls {
  /** The flow the controls are placed in. */
  protected readonly flow = inject(VflowComponent);
  /** Accessible names of the group and of the buttons; pass only the ones to change. */
  readonly labels = input<Partial<VuiControlsLabels>>({});
  protected readonly text = computed(() => ({ ...LABELS, ...this.labels() }));

  protected readonly zoom = computed(() => this.flow.viewport().zoom);
  protected readonly canZoomIn = computed(() => this.zoom() < this.flow.settings.maxZoom() - 1e-6);
  protected readonly canZoomOut = computed(() => this.zoom() > this.flow.settings.minZoom() + 1e-6);
}
