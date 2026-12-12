You can create markers for both edges and connections.

- **Edges**: Specify `start` and `end` markers for corresponding parts of the edge. The built-in markers are two
  `type`s: `arrow` and `arrow-closed`. `width`, `height`, `orient` and `strokeWidth` are optional. Any other shape
  is a custom marker, see below.
- **Connections**: `markers` in `ConnectionSettings` takes the same `{ start, end }` as an edge.

A marker is an object with a `type` and optional size, or the type alone: `markers: { end: 'arrow' }`. Markers
take the stroke color of the edge that references them (`context-stroke`), so a themed or selected edge colors its
arrowheads automatically, and their stroke is `strokeWidth` flow units wide at any size, `2` by default: an edge
drawn thicker sets the same `strokeWidth` on its markers. Bind `ctx.markerStart()` / `ctx.markerEnd()` in your
edge template.

The arrow tip touches the connection point of the handle. The path itself ends earlier, so the square end of the
line stays hidden: under a closed arrowhead it ends at the base of the arrow, which covers a line up to half the
marker width; through an open arrow it runs to just short of the tip. `sourcePoint` and `targetPoint` that a custom
curve receives are already moved by that distance when the edge has a marker on that end.

In the demo each edge is labeled with its markers. `Mobile` and `API` are not connected: drag from one to the other
to see the connection line end with the `arrow` of `markers.end`. The demo gives the new edge the same marker.

{{ NgDocActions.demoPane("MarkersDemoComponent") }}

## Custom markers

The built-in types are shapes the library ships; any other `type` is a shape you declare with `ng-template[vMarker]`.
The flow renders one `<marker>` element per distinct marker for both, with the `width`, `height`, `orient` and
`strokeWidth` the marker asks for and the stroke of the edge, so a declared shape is used exactly like an arrow:
as the type alone, or as an object with a size. The connection line accepts it in its `markers` as well.

{% raw %}

```html
<vflow [nodes]="nodes" [edges]="edges">
  <ng-template vMarker="diamond" vMarkerRefX="-8">
    <svg:polygon fill="context-stroke" points="-1,0 -5,-4 -9,0 -5,4" />
  </ng-template>
</vflow>
```

A shape of one element can use the structural form, with the `refX` key:

```html
<svg:polygon *vMarker="'diamond'; refX: -8" fill="context-stroke" points="-1,0 -5,-4 -9,0 -5,4" />
```

```ts
edges = createEdges([{ id: 'order-line-item', source: 'order', target: 'line-item', markers: { end: { type: 'diamond', width: 24 } } }]);
```

{% endraw %}

The shape draws in the viewBox `-10 -10 20 20` with its tip vertex at `x = -1`, so that its stroke ends at `0`,
the point that touches the handle, and its body towards negative `x`. `vMarkerRefX` is the `refX` of the SVG
marker: the `x` of the shape where the path ends, in the same coordinates as the shape. Put it one unit inside the
back vertex of the shape, under its stroke: the diamond above reaches `x = -9`, so its `refX` is `-8`. The flow ends
the path that far before the handle, so the tip still touches it, and the line neither leaves a gap at the back nor
runs through an open circle or diamond; for a bar, `refX` is on the bar. Set `fill="none"` or `fill="context-stroke"` on the shape
yourself. Stroke properties inherit from the marker element. The stroke is `strokeWidth` flow units wide at any
marker size, `2` by default like the default edge line, so a line meets its marker without a step; give a marker
of a thicker edge the same `strokeWidth`. Your CSS can still override the stroke through the `data-v-marker="<type>"`
attribute, in marker units. A type without a declared shape renders an empty marker.

The demo declares five shapes and labels each edge with its start and end markers. Its connection line ends with
the `circle-closed` shape.

{{ NgDocActions.demoPane("CustomMarkersDemoComponent") }}
