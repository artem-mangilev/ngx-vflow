import { Directive } from '@angular/core';

/**
 * A visual group with a title around other nodes: a tinted surface with a hairline, like a macOS group box. Parent relationships and shared movement
 * stay in graph data; this directive does not create them. Selection is read from the core node host and
 * colors the edge like `vuiNode`'s. The tint is opaque: nested groups do not add up, so in the dark theme a group never
 * gets lighter than the cards in it.
 */
@Directive({
  selector: '[vuiGroup]',
  host: {
    class: `vui-group
      relative rounded-vui-surface border border-vui-border
      bg-[color-mix(in_oklab,var(--vui-background),var(--vui-muted)_8%)] text-vui-foreground
      [[data-v-selected]_&]:border-vui-accent
      [[data-v-selected]_&]:ring-1
      [[data-v-selected]_&]:ring-vui-accent
      forced-colors:[[data-v-selected]_&]:outline-2
      forced-colors:[[data-v-selected]_&]:outline-offset-2
      forced-colors:[[data-v-selected]_&]:outline-[Highlight]`,
  },
})
export class VuiGroup {}

/**
 * Header row of a group, set in semibold like a card header: a title, meta, icon or actions share the
 * baseline of the title's first line.
 */
@Directive({
  selector: '[vuiGroupHeader]',
  host: {
    class: `vui-group-header
      flex items-baseline gap-vui-2 px-vui-3 py-vui-2 border-b border-vui-separator
      font-semibold`,
  },
})
export class VuiGroupHeader {}
