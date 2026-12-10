import { Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { resizable } from '../utils/resizable';
import { tap } from 'rxjs/operators';
import { FlowSettingsService } from '../services/flow-settings.service';
import { FlowRenderingService } from '../services/flow-rendering.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/** Measures the root of the flow, which the application sizes with CSS, for the parts that need its size. */
@Directive({
  standalone: true,
  selector: 'div[flowSizeController]',
})
export class FlowSizeControllerDirective {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private flowSettingsService = inject(FlowSettingsService);

  constructor() {
    // The first size is read with the first measurement of the nodes, not when the observer first reports after the
    // frame: the flow cannot initialize without a size, so waiting for the observer would cost a frame before the
    // first paint. A DOM without layout gets no size, as the observer gives it none.
    const hasLayout = inject(FlowRenderingService).hasLayout;
    afterNextRender({
      read: () => {
        if (!hasLayout) return;
        const host = this.host.nativeElement;
        const style = getComputedStyle(host);
        const width = host.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const height = host.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        this.flowSettingsService.computedFlowWidth.set(width);
        this.flowSettingsService.computedFlowHeight.set(height);
      },
    });
    resizable([this.host.nativeElement], inject(NgZone))
      .pipe(
        tap(([entry]) => {
          const { width, height } = entry.contentRect;
          this.flowSettingsService.computedFlowWidth.set(width);
          this.flowSettingsService.computedFlowHeight.set(height);
        }),
        takeUntilDestroyed(),
      )
      .subscribe();
  }
}
