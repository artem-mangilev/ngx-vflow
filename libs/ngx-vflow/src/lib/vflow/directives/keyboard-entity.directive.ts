import { Directive, ElementRef, computed, effect, inject, input } from '@angular/core';
import { NodeModel } from '../models/node.model';
import { FlowEntity } from '../interfaces/flow-entity.interface';
import { KeyboardLabelsService } from '../services/keyboard-labels.service';
import { FlowSettingsService } from '../services/flow-settings.service';
import { ViewportService } from '../services/viewport.service';
import { getViewportBounds, getViewportForBounds } from '../utils/viewport';
import { getNodesFlowBounds } from '../utils/nodes';
import { getOverlappingArea } from '../utils/rect';

/**
 * One entity as a Tab stop: its focusability, the description read out with it, and the pan that brings a node back
 * into view when focus reaches it offscreen. The commands themselves are dispatched by the graph container.
 */
@Directive({
  selector: '[vflowKeyboardEntity]',
  host: {
    '(focus)': 'onFocus()',
  },
})
export class KeyboardEntityDirective {
  public readonly vflowKeyboardEntity = input.required<FlowEntity>();
  public element = inject<ElementRef<HTMLElement | SVGElement>>(ElementRef).nativeElement;
  private keyboardLabels = inject(KeyboardLabelsService);
  private settings = inject(FlowSettingsService);
  private viewport = inject(ViewportService);

  constructor() {
    // An effect, not a host binding: a read in a host binding of a graph list view joins the reactive consumer of
    // the whole list, and a change would refresh every entity view.
    effect(() => {
      this.element.setAttribute('tabindex', this.vflowKeyboardEntity().focusable() ? '0' : '-1');
    });
  }

  public description = computed(() => {
    const model = this.vflowKeyboardEntity();
    if (!model.focusable() || this.element.closest('[data-v-no-keyboard]')) return '';
    const labels = this.settings.ariaLabels();
    const node = model instanceof NodeModel;
    return this.keyboardLabels.text(node ? labels.nodeInstructions : labels.edgeInstructions, {
      selectable: model.selectable(),
      // Movement needs a selected node: promise it only where the keys, or the application, can select it.
      movable: node && model.draggable() && (model.selectable() || model.selected()),
    });
  });

  private readonly autoPanOnFocus = computed(() => {
    const autoPan = this.settings.autoPan();
    return typeof autoPan === 'boolean' ? autoPan : (autoPan.nodeFocus ?? true);
  });

  protected onFocus() {
    const model = this.vflowKeyboardEntity();
    if (
      !(model instanceof NodeModel) ||
      !model.focusable() ||
      !this.autoPanOnFocus() ||
      !this.element.matches(':focus-visible') ||
      this.element.closest('[data-v-no-keyboard]')
    )
      return;
    const bounds = getNodesFlowBounds([model]);
    const width = this.settings.computedFlowWidth();
    const height = this.settings.computedFlowHeight();
    const viewport = this.viewport.readableViewport();
    if (
      width <= 0 ||
      height <= 0 ||
      bounds.width <= 0 ||
      bounds.height <= 0 ||
      getOverlappingArea(bounds, getViewportBounds(viewport, width, height)) > 0
    )
      return;
    this.viewport.change(
      getViewportForBounds(bounds, { width, height }, { minZoom: viewport.zoom, maxZoom: viewport.zoom }),
    );
  }
}
