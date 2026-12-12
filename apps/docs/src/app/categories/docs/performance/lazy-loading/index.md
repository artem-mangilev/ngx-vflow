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
node gets its view, so a `@defer` without a trigger is enough: it loads the content once the browser is idle after
that.

```
<vflow [virtualization]="true" [nodes]="nodes" [edges]="edges">
  <ng-template let-ctx vNode>
    @defer {
      <your-node />
    }
  </ng-template>
</vflow>
```

Without virtualization every template renders at once, and `@defer (on viewport)` waits for the node to enter the
viewport of the flow: the flow clips its content, and the browser counts a node outside the clip as hidden. The
trigger watches the `@placeholder`, which needs a single root element. Give the node a `width` and `height` and let
the placeholder fill it, so that it has a box to watch:

```
<vflow [nodes]="nodes" [edges]="edges">
  <ng-template let-ctx vNode>
    @defer (on viewport) {
      <your-node />
    } @placeholder {
      <div style="width: 100%; height: 100%"></div>
    }
  </ng-template>
</vflow>
```

The browser also counts a node as hidden while the whole flow is scrolled out of the page.
