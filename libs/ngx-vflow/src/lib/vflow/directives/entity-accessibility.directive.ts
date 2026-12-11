import { Directive, ElementRef, effect, inject, input, Signal } from '@angular/core';
import { KeyboardEntityDirective } from './keyboard-entity.directive';
import { DescriptionService } from '../services/description.service';

/** Shared semantics for the library-owned HTML and SVG entity wrappers. */
export type EntityAccessibility = {
  label: string;
  description?: string;
  /** `aria-roledescription`, the word a screen reader says instead of the role. */
  roleDescription?: string;
  role?: 'group' | 'region' | 'img';
};

/** Applies role, name and description to the element of the current injection context. */
export function bindEntityAccessibility(source: () => EntityAccessibility): void {
  const element = inject<ElementRef<Element>>(ElementRef).nativeElement;
  const describer = inject(DescriptionService);
  const keyboard = inject(KeyboardEntityDirective, { self: true, optional: true });

  effect((onCleanup) => {
    const { label, description: entityDescription = '', roleDescription, role = 'group' } = source();
    element.setAttribute('role', role);
    if (roleDescription) element.setAttribute('aria-roledescription', roleDescription);
    else element.removeAttribute('aria-roledescription');
    const description = [entityDescription, keyboard?.description()].filter(Boolean).join(' ');
    element.setAttribute('aria-label', label);
    onCleanup(describer.describe(element, description));
  });
}

@Directive({ selector: '[vflowA11y]' })
export class EntityAccessibilityDirective {
  // Pass the model: Angular dev reflection stringifies bare signals and reads them in the parent view.
  public vflowA11y = input.required<EntityAccessibility | { accessibility: Signal<EntityAccessibility> }>();

  constructor() {
    bindEntityAccessibility(() => {
      const value = this.vflowA11y();
      return 'accessibility' in value ? value.accessibility() : value;
    });
  }
}
