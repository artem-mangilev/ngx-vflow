# @vflow/ui

Optional, directive-first design-system primitives for ngx-vflow. Requires Angular 20, 21 or 22.
It is not published as a package: `@vflow/cli` copies these sources and their tokens into your workspace.

Import individual directives or the `Vui` array from `@vflow/ui` into your standalone
component. They style your own HTML/SVG without adding wrappers; `vuiHandle` is itself a core handle.

```html
<section data-vui-theme="light">
  <article vuiNode>
    <header vuiNodeHeader>
      <span vuiTitle>Review invoice</span>
    </header>
    <div class="p-vui-3">Your content and controls</div>
    <footer vuiNodeFooter>
      <span vuiMeta>Waiting for approval</span>
      <button type="button" class="ms-auto" vNoDrag>Approve</button>
    </footer>
  </article>
</section>
```

## Styles

The application needs Tailwind CSS v4. `npx @vflow/cli ui` copies the tokens (`vflow-ui.css`) next to its global
stylesheet, imports them after Tailwind and copies the parts, whose utilities your Tailwind pipeline then generates. In this workspace `apps/docs/src/styles.css` compiles the parts for docs and e2e.

The parts use Tailwind utilities from the package's own `vui` theme keys (`bg-vui-surface`, `p-vui-3`,
`rounded-vui-surface`), without a Tailwind prefix, and the application's type utilities (`text-xs`,
`font-semibold`). A detail of one part is an arbitrary value in that part, not a key. Rules live in
cascade layers; unlayered application styles override them.

## Parts

| Area       | Parts                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------- |
| Shells     | `vuiNode` with `vuiNodeHeader`, `vuiNodeFooter`; `vuiRow`; `vuiGroup` with `vuiGroupHeader` |
| Text roles | `vuiTitle`, `vuiMeta`                                                                       |
| Handle     | `vuiHandle`: core `vHandle` with the look of a connection point                             |
| Edge       | `vuiEdge` and `vuiConnection` on the SVG path, `vuiEdgeLabel` for HTML labels               |
| Overlay    | `vuiToolbar`                                                                                |
| Viewport   | `<vui-controls>` inside `vflow`: zoom in/out, fit view and your own buttons for that flow   |

Buttons and badges come from your design system, as React Flow UI takes them from shadcn/ui; `vui-controls` gives
its projected buttons the look of its own.

`vuiNode`, `vuiGroup` and `vuiEdge` show the selection of their core host (`data-v-selected`); nothing to bind. `vuiEdge` draws the path and the markers of its edge, and `vuiConnection`, inside a `vConnection` template, those of the connection in progress: neither has `d` or markers to bind. Put `vuiHandle` with the handle inputs `handleType`,
`position`, `handleId`, `canStart` and `canAccept` on the element that is the connection point: it applies core
`vHandle` as a host directive and shows its connection feedback. For flow interaction compose the parts with core
gesture exclusions (`vNoDrag`, `vNoSelect`); a click on a presentation selects its node or edge, and the edge hit
area sits inside the `<svg:g>` an edge template starts with. UI never changes roles, focus or graph state.

## Theme

The light theme is the default on `:root`, like shadcn's. Put `data-vui-theme="dark"` on the editor ancestor (any element,
including `<html>`), or `data-vui-theme="light"` to force light inside a dark scope. A theme is a scope, as in shadcn:
override its roles on `:root` or on an element with `data-vui-theme`, where the core tokens are resolved from them.
An application that switches its dark mode with a class (`.dark`) adds it in its copy of `vflow-ui.css` to the dark
values and to the block that sets the core tokens.

- theme roles, read by the parts: `--vui-background`, `--vui-surface`, `--vui-surface-muted`, `--vui-shade`, `--vui-foreground`,
  `--vui-muted`, `--vui-line`, `--vui-border`, `--vui-accent`, and the handle validity tones `--vui-success`, `--vui-danger`;
- scales: `--vui-space`, `--vui-radius`;
- elevation: `--vui-shadow-node`, `--vui-shadow-floating`;
- core tokens, one per part core draws (`--v-selection-box`, `--v-resize-control`, `--v-focus`, `--v-minimap-mask`…):
  the theme sets them from the roles; override one on any element inside the scope to change only that part.

Text (typeface, size, line height, letter spacing) and transition timing come from the application.

Every size, padding and radius of the parts derives from `--vui-space` and `--vui-radius`. Part details are ordinary
CSS on the `.vui-*` selectors. An explicit `data-vui-theme` scope also sets `color-scheme` and `accent-color`. The
values are the Tailwind palette, as in shadcn/ui's zinc base with its blue theme; `--vui-accent` is the one accent.
States retain text/icons alongside their colors.

See the [@vflow/ui](https://www.ngx-vflow.org/packages/ui/overview) pages of the docs for the complete
directive/token reference, and the Applications examples for the workflow, pipeline, ERD/mapping and relationships
map. Core is headless: it renders no presentation of its own, so every graph
uses these parts or your own templates.

`@vflow/ui` is not published to npm: the `@vflow/cli` `ui` generator copies these sources into the application.
