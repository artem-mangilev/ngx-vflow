{{ NgDocActions.demoPane("LazyLoadingDemoComponent") }}

Each node of the demo stands in for a widget that is heavy to load: a chart, a data grid, a map. The nodes are far
apart, so one is in view at a time, and the bar lists the components as the flow imports them.

> **Note**
> Open the network tab in DevTools to see components being loaded dynamically.

A node whose `component` is a `() => import(...)` factory loads its chunk when the node gets a view. Without
virtualization every node gets one at once, so every factory is called on the first render. With
[virtualization](/docs/performance/virtualization) on, a node gets its view when the viewport first reaches it, one of
its edges crosses the viewport or a node of its group is in view, and only then is its factory called:

```html
<vflow [virtualization]="true" [nodes]="nodes" [edges]="edges" />
```

A node that has not loaded has no content to measure, so give it a `width` and `height`.

## Lazy loading component nodes

To adapt your existing component nodes, replace component classes in the `component` field with dynamic import factories. A component registered under a key with `withNodeComponents()` is lazy in the same way when its registration is a factory.

```ts
// Eagerly loaded
{
  id: 'revenue',
  point: { x: 0, y: 0 },
  component: RevenueChartNodeComponent,
}

// Lazy loaded
{
  id: 'revenue',
  point: { x: 0, y: 0 },
  component: () => import('./components/revenue-chart-node.component').then((m) => m.RevenueChartNodeComponent)
}
```

## Lazy loading template nodes

A template node defers its content with Angular's own `@defer`. Under virtualization the template renders when the
node gets its view, so a plain `@defer` is enough; without it, `@defer (on viewport)` waits for the content to scroll
into view.

```html
<vflow [virtualization]="true" [nodes]="nodes" [edges]="edges">
  <ng-template let-ctx vNode>
    @defer {
    <your-node />
    }
  </ng-template>
</vflow>
```
