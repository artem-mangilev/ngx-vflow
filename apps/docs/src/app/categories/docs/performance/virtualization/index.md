This guide shows how to turn on viewport virtualization for a large graph and how to get the most from it. A node
gets its view when the viewport first reaches it, so the first paint costs only what is in view. Nodes and edges that
leave the viewport get `display: none`: their components stay mounted and keep their state, and only layout and
paint are saved, not memory.

The demo holds 10000 nodes in 100 rows and opens on the middle of the graph. Pan and zoom it: only the nodes and
edges in view are laid out and painted. Its `minZoom` keeps about a hundred nodes in view: virtualization saves the
work of what is hidden, so a view of the whole graph would be as slow as no virtualization at all.

{{ NgDocActions.demoPane("VirtualizationDemoComponent") }}

## Turn it on

Bind the input on the flow:

```html
<vflow [nodes]="nodes" [edges]="edges" [virtualization]="true" />
```

To turn it on for every flow of an application or a route, set `virtualization: true` in `withSettings()`.

## Decide whether you need it

Virtualization helps when most of the graph is outside the viewport most of the time. If the whole graph usually
fits in the view, everything visible is still drawn, and culling only adds work. The
[stress test](/examples/recipes/stress-test) renders 2000 nodes without it, so you can compare both on your device.

## Keep the visible nodes cheap to paint

Prefer borders or blur-free shadows for the resting state of a node, and keep `box-shadow` with a blur radius and
`filter` for hover and selection. Blurred effects dominate the cost of zooming and panning once the layout work is
gone.

## Know what is mounted

A node gets its view, and a measured size, the first time the viewport reaches it, one of its edges crosses the
viewport, or a node of its group, its parents and children, is in view. Until then:

- `getNodeRect()` returns `undefined` for it and `getNodesBounds()` skips it;
- `fitView()` counts it at its point with its `width` and `height`, or the default size of a node, so a fit of the
  whole graph can be off by the difference for content-sized nodes;
- a custom curve between two such nodes is not drawn, even where it passes through the viewport.

A view, once created, stays. A flow with an initialization gate, such as `vxLayout`, mounts every node, as a layout
needs every size.

## Keep sizes exact for hidden nodes

If the content of a node can change size while the node is offscreen and other code depends on that size, keep the
geometry in your own state. The library refreshes its measurement only when the node returns to the view.

## Load node components on first view

A node whose `component` is a `() => import(...)` factory calls it when the node gets its view, so its chunk loads
on first view too. See [Lazy loading](/docs/performance/lazy-loading).

## Keep keyboard users in mind

Tab skips hidden nodes and edges. Leave virtualization off where every entity must be reachable by keyboard.
