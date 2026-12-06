`@vflow/ui` is an optional design system for `ngx-vflow`, built on Tailwind CSS v4. Its parts are directives that
style elements of your own templates: cards, rows, ports, edges, groups, toolbars and viewport controls. A CLI copies
the parts and their tokens into your workspace, in the way of shadcn/ui, so the code is yours to edit.

The parts in complete applications: [Workflow](/examples/applications/workflow),
[Image pipeline](/examples/applications/pipeline), [ERD and schema mapping](/examples/applications/erd-schema-mapping)
and [Relationships map](/examples/applications/relationships-map).

## Install

The application needs Tailwind CSS v4 ([setup for Angular](https://tailwindcss.com/docs/installation/framework-guides/angular)).
Then, in the root of the workspace:

```bash
npx @vflow/cli ui
```

It copies `vflow-ui.css` next to the global stylesheet, imports it after `@import 'tailwindcss'`, and copies the
parts under the `@vflow/ui` import alias; see [CLI](/packages/cli). Import them next to `Vflow`:

```typescript
import { Vui } from '@vflow/ui';
import { Vflow } from 'ngx-vflow';

@Component({ imports: [Vflow, Vui] })
```

## Parts

A part adds a `.vui-*` class to your element and nothing else: no wrapper, no role, no graph state. The card below is
built from them; each callout names the part of the element it points at.

{{ NgDocActions.demoPane("AnatomyDemoComponent") }}

{% raw %}

```html
<article *vNode="let ctx" vuiNode>
  <header vuiNodeHeader><span vuiTitle>Send invoice</span></header>
  <div vuiRow>Order <span vuiHandle handleType="target" position="left"></span></div>
  <div vuiRow>Invoice <span vuiHandle handleType="source" position="right"></span></div>
  <footer vuiNodeFooter><span vuiMeta>Due tomorrow</span></footer>
</article>
```

{% endraw %}

| Part                                        | Use                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `vuiNode`, `vuiNodeHeader`, `vuiNodeFooter` | The card of a node and its optional header and footer                                                  |
| `vuiRow`                                    | A row: a field, a typed input, a list item                                                             |
| `vuiGroup`, `vuiGroupHeader`                | A tinted group and its title row                                                                       |
| `vuiTitle`, `vuiMeta`                       | Primary and secondary text in any part                                                                 |
| `vuiHandle`                                 | Core `vHandle` with the look of a connection point; `[vuiHandleConnected]` fills it while it has edges |
| `vuiEdge`, `vuiConnection`                  | The line of an edge and of the connection in progress: each draws its own path and markers             |
| `vuiEdgeLabel`                              | The surface of an HTML edge label                                                                      |
| `vuiToolbar`                                | The surface of `v-node-toolbar` content                                                                |
| `<vui-controls>`                            | Zoom in, zoom out and fit view for the flow it is in; projects your own icon buttons                   |

- Selection comes from core: a card, a group or an edge shows the selection of the node or edge it is in.
- A handle shows the connection in progress from its `data-v-handle-state`: a halo while it can start a
  connection or is the candidate, filled when the candidate is valid.
- There are no buttons or badges: use the ones of your design system, with `vNoDrag` on controls inside a node.
- Place `<vui-controls>` with [`vPanel`](/docs/viewport/panel): `<vui-controls vPanel="bottom-left" />`.

## Themes

The light theme is the default. Put `data-vui-theme="dark"` on an ancestor of a flow, up to `<html>`, for the dark
one; `data-vui-theme="light"` forces light inside a dark scope. The nodes, edges, markers, toolbars and the minimap
all follow the scope.

{{ NgDocActions.demo("ThemesDemoComponent", { container: false }) }}

If the application already switches its dark mode with a class, as shadcn/ui and spartan do with `.dark`, add that
class in your copy of `vflow-ui.css` to the dark values and to the block that sets the core tokens, and the flows
follow the application without an attribute:

```css
.dark,
[data-vui-theme='dark'] {
  --vui-background: oklch(0.141 0.005 285.823);
  /* … */
}

:root,
.dark,
[data-vui-theme] {
  --v-background: var(--vui-background);
  /* … */
}
```

To restyle, override the theme roles on the scope, and the parts and the parts core draws change together:

```css
.my-editor[data-vui-theme] {
  --vui-accent: #0f766e;
  --vui-radius: 4px;
  --vui-space: 3px;
}
```

The roles, their values and the core tokens they set are on the [Tokens](/packages/ui/tokens) page. Everything else
is ordinary CSS on the `.vui-*` classes.
