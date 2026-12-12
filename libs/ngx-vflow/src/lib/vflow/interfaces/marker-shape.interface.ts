import { TemplateRef } from '@angular/core';

/** A marker shape the application declares with `ng-template[vMarker]`, keyed by its type in the flow. */
export interface MarkerShape {
  template: TemplateRef<void>;
  /** The x of the shape where the path ends, as the SVG `refX`, in marker units. */
  refX: number;
}
