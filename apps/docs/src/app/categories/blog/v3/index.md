> Draft. Lines marked TODO are still open.

vflow 3.0 is out. It is no longer one library but three layers: a headless core, a UI kit and extensions. Nodes are
plain HTML now instead of HTML wrapped in SVG `foreignObject`, so a node can hold any CSS and any component, in every
browser. The core has no dependencies beyond Angular and rxjs, pan and zoom on large graphs are orders of magnitude
faster, and the whole flow can be used from the keyboard.

3.0 needs Angular 20 or later. The [migration guide](/docs/getting-started/migration) lists every breaking change.

## Why a major release

In 2.x the whole flow was one SVG element, and every HTML node lived inside a `foreignObject`. Browsers treat
`foreignObject` as a corner case, and most of the bugs reported against vflow came from there: nodes drawn in the
wrong place in Safari, a rendering glitch in Chrome patched with a magic number, and a wrapper that had to be resized by
hand whenever the content of a node changed.

3.0 drops it. Nodes, edge labels and toolbars are ordinary HTML in a layer that the viewport moves with a CSS
transform; SVG is left only for what it is good at, the edges and the connection line. What works on a page now works
inside a node, with no list of exceptions per browser.

Fixing this meant touching every part of the library, so we took the chance to fix the rest of its foundations at
the same time. That is what the rest of this post is about.

## Headless core, UI kit, extensions

vflow 3.0 is a set of packages with one core:

- **Headless core**, `ngx-vflow`. The graph, the viewport, gestures, connections, selection and accessibility. It
  draws nothing: every node and edge is your template or your component. It also no longer breaks when loaded in
  Node.js, so an application with server rendering or prerendering builds and runs. Rendering a flow on the server is
  not there yet.
- **UI kit**, [`@vflow/ui`](/packages/ui/overview). Ready nodes, ports, edges and canvas controls for when you do not
  want to draw your own. In the way of shadcn/ui, [`@vflow/cli`](/packages/cli) copies them into your app, and from
  then on the code is yours to change.
- **Extensions**. [`@vflow/layout`](/packages/layout) arranges a graph with dagre, ELK, d3-force or d3-hierarchy,
  [`@vflow/routing`](/packages/routing) draws edges around nodes, and [`@vflow/auto-size`](/packages/auto-size) grows
  groups around their children. They are built on the public API of the core, and you install only the ones you need.

The split keeps the core small and stable, and lets everything around it move at its own pace.

## Dependency-free

2.x needed `d3-zoom`, `d3-drag` and `d3-selection` with their types to pan, zoom and drag. 3.0 needs nothing beyond
Angular and rxjs.

The reason was not only the install size. d3 listened to mouse and touch events separately from the rest of the
library, and it owned the DOM it listened on, so gestures could not easily cooperate with nodes, handles and resize
controls. 3.0 has one gesture layer on Pointer Events for everything: panning, zooming, pinching, dragging nodes,
connecting and resizing. Touch and pen now work everywhere, connections included, and parts of a node can opt out of
gestures with attributes such as `vNoDrag` and `vNoPan`.

## It is faster

We compared 2.7 and 3.0 on the same graph of HTML nodes, without virtualization, in production builds (medians of
five runs, headless Chromium on an M1 Pro):

|                                          | 2.7     | 3.0     |
| ---------------------------------------- | ------- | ------- |
| Panning 5000 nodes, script time          | 62 s    | 56 ms   |
| Panning 5000 nodes, frames over 50 ms    | 121     | 0       |
| Panning 10000 nodes, script time         | 73 s    | 49 ms   |
| Zooming out over 5000 nodes, script time | 21 s    | 0.2 s   |
| App bundle, gzip                         | 90.5 KB | 82.8 KB |

Most of the gain comes from keeping the work of a frame proportional to what is on screen, not to the size of the
graph.

Virtualization changed too. In 2.x it removed nodes outside the viewport from the page and showed a canvas preview
during gestures. In 3.0 nodes stay mounted and keep their state; nodes outside the viewport are hidden, and the ones
to show are found through a spatial index, so a pan only touches the nodes entering and leaving the view.

> TODO: the first load of a large graph is slower in 3.0 (10000 nodes: 4.8 s in 2.7, 12.7 s in 3.0). The cause is
> being investigated; this section changes with the result.

## Accessibility

Every node and edge can be reached and used from the keyboard. Entities have accessible names and instructions for
screen readers, focus is clearly visible, and when a focused node is deleted, focus returns to the page instead of
getting lost. See [Accessibility](/docs/interactions/accessibility).

## New APIs

The most useful additions, by area:

- **Setup.** `provideVflow()` with features such as `withSettings()`, `withShortcuts()` and `withAccessibility()`
  configures every flow of an app or a route in one place. See [Configuration](/docs/getting-started/configuration).
- **Viewport.** `setCenter()`, `zoomIn()`, `zoomOut()` and `fitView()` animate; `vPanel` pins content to a corner of
  the flow and `vPortal` places your own content on the canvas. See [Viewport control](/docs/viewport/viewport-control).
- **Geometry.** `getNodeRect()`, `getNodesAtPoint()`, `getIntersectingNodes()` and conversions between screen and flow
  coordinates. See [Geometry utilities](/docs/graph/geometry-utilities).
- **Graph operations.** `addNodes()`, `removeElements()`, `reparentNodes()`, `reconnectEdges()`, `getIncomers()` and
  `getOutgoers()` for the common edits and queries. See [Graph operations](/docs/graph/graph-operations).
- **Connections.** Any element becomes a handle with `vHandle`; one validator receives both ends of a connection with
  their nodes. See [Connections](/docs/handles/connections).

Types are stricter as well: the data of nodes and edges is inferred where you create them and carried through the
flow, its events and its templates.

## Documentation

The documentation was rewritten along with the library, and its pages are now prerendered at build time, so they
open faster.

## Upgrading

Update Angular to version 20, 21 or 22 and remove the d3 packages. Every input of the flow is now a signal input, and
the library runs without zone.js. Work through the [migration guide](/docs/getting-started/migration) from top to
bottom: templates and components first, then inputs, then events.

> TODO: a rough estimate of the effort for a typical app.

## What comes next

> TODO: plans after 3.0, thanks to contributors and issue reporters.

Questions and bug reports are welcome on [GitHub](https://github.com/artem-mangilev/ngx-vflow).
