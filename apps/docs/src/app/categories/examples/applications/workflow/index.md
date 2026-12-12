A support workflow that runs itself: each ticket follows the branch of its priority, step by step, and both branches
end at the same step.

{{ NgDocActions.demo("WorkflowDemoComponent", { container: false }) }}

```typescript file="./workflow-demo.component.ts"

```

## What the example shows

- One node presentation for every kind of step: an icon tile, a title, the service and a status.
- Branches leave the condition by exits of their own (`sourceHandle`) and are named by edge labels.
- The run is the application's own state, drawn by utilities on `data-status` and `data-state`; a selected edge keeps the library color.
- The run follows the edges, so a new connection changes the next run. Under reduced motion the demo shows a finished run and does not animate.
