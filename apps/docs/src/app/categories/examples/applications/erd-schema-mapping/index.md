A schema editor with two diagrams on one canvas, each in its own frame: relationships between Customer and Order,
and a field mapping from a CRM contact to an ERP contact.

Drag from a port to a port of the same type to connect two fields; the label says what the connection does. Remove a
connection with its label button, or select it and press Delete. Add a field from the last row of a table; hover a row
to delete it.

{{ NgDocActions.demo("EntitiesDemoComponent", { container: false }) }}

```typescript file="./entities-demo.component.ts"

```

## What the example shows

- Tables and mappings share one `vuiRow` structure. Handles are keyed by field IDs, separate for the two sides
  (`in:field-id` and `out:field-id`), so renaming a field or reordering rows keeps its edges.
- Free ports and row actions show when a row is hovered or focused, or its table is selected; connected ports always
  show.
- Fields belong to the application: Enter adds the draft and Escape drops it, a taken name is refused with the
  reason, and deleting a field removes every edge on it. The new row gets its own ports at once, and the frame grows
  with the table.
- Type compatibility is the application's connection validator, not a rule of the UI parts.
- Frames are group nodes with the tables as children. A frame moves its tables along but does not hold them in
  (`extent` is lifted), and grows with their fields, not with where they are dragged. Frames are drawn below the edges
  (`parentsBelowEdges`), so the connections inside them stay selectable.
- The `1 → N` label illustrates cardinality; it is not SQL schema validation or a crow's-foot marker.

## Long tables: scroll and collapse

A table longer than its box hides rows, and their edges still need somewhere to end. Scroll the Product rows with the
wheel, or collapse a table with the button in its header.

{{ NgDocActions.demo("ScrollCollapseDemoComponent", { container: false }) }}

```typescript file="./scroll-collapse-demo.component.ts"

```

### What the example shows

- Scrolling needs no code. The rows stay mounted in an overflow container that owns the wheel through `vNoWheel`;
  without it the wheel zooms the graph.
- Core measures the handles again when the list scrolls. The handle of a row out of view waits on the border of the
  list, so its edge never ends outside it; several hidden rows share that point.
- Such a handle carries `data-v-handle-clipped` and has no magnet. The demo shrinks it to a mark of its edge and
  takes the pointer away from it, so a connection is made with a row in view.
- Collapsing is a policy of this demo, not of the library: the header renders proxy handles with the same IDs, so
  every edge moves to the header, and expanding puts the endpoints back on the rows.
- Neither changes the model: the UI never removes or re-creates an edge, and the picture holds at any zoom level.
