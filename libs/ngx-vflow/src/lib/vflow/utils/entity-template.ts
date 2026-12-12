import { Signal, TemplateRef } from '@angular/core';

/** A `vNode` or `vEdge` template with its `when` predicate. */
export interface EntityTemplate<C> {
  templateRef: TemplateRef<C>;
  when: Signal<((data: never) => boolean) | undefined>;
}

/**
 * The template of the first `when` the data passes, in declaration order, else the first template without `when`.
 * The data is read only for a template with `when`, so a flow with one plain template does not track it.
 */
export function entityTemplate<C>(
  templates: readonly EntityTemplate<C>[],
  data: Signal<unknown>,
): TemplateRef<C> | undefined {
  let fallback: TemplateRef<C> | undefined;
  for (const template of templates) {
    const when = template.when() as ((data: unknown) => boolean) | undefined;
    if (!when) fallback ??= template.templateRef;
    else if (when(data())) return template.templateRef;
  }
  return fallback;
}
