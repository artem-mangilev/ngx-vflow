import { Injectable, inject } from '@angular/core';
import { FlowEntitiesService } from './flow-entities.service';
import { FlowEntity } from '../interfaces/flow-entity.interface';
import { KeyboardService } from './keyboard.service';

@Injectable()
export class SelectionService {
  private flowEntitiesService = inject(FlowEntitiesService);
  private keyboardService = inject(KeyboardService);

  /**
   * Selects an entity, or clears the selection for `null`. The flow never writes `selected` of an unselectable
   * entity: it is neither selected nor deselected here.
   */
  public select(entity: FlowEntity | null): void {
    if (entity && (!entity.selectable() || entity.selected())) return;

    if (!this.keyboardService.isActiveModifier('multiSelection')) {
      this.writable().forEach((item) => item.selected.set(false));
    }

    entity?.selected.set(true);
  }

  /** Returns whether any selection state changed. */
  public selectFromKeyboard(entity: FlowEntity | null, toggle: boolean): boolean {
    if (entity && !entity.selectable()) return false;
    if (entity && toggle) {
      entity.selected.set(!entity.selected());
      return true;
    }
    let changed = false;
    for (const item of this.writable()) {
      const selected = item === entity;
      if (item.selected() !== selected) {
        item.selected.set(selected);
        changed = true;
      }
    }
    return changed;
  }

  /** The entities whose selection the flow may write. */
  private writable(): FlowEntity[] {
    return this.flowEntitiesService.entities().filter((entity) => entity.selectable());
  }
}
