A support workflow that runs by itself. A ticket comes in through a webhook, a condition reads its priority, and the
run follows the edges: an urgent ticket pages the on-call engineer and opens an incident at the same time, a normal
one gets an auto-reply, a day of waiting and a rating request. Every step shows where it stands, and the branch the
ticket did not take is ruled out. Tickets alternate, so both branches run in turn.

Pause stops the runs; with reduced motion they wait for Run. Drag the steps, connect an exit to another step and the
next run takes the new edge; select an edge and press Delete to remove it.

{{ NgDocActions.demo("WorkflowDemoComponent", { container: false }) }}

```typescript file="./workflow-demo.component.ts"

```

## What the example shows

- One node presentation for every kind of step: an icon tile colored by kind, a title, the service under it and a status at the right. The trigger adds a body with the payload of the current ticket.
- Branching with one exit per branch: each branch of the condition is a `vuiRow` with a `vuiHandle` of its own, and `sourceHandle` on an edge says which branch it belongs to.
- The run is the application's own state: a status per step, and edge states derived from the steps at both ends. Utilities keyed on `data-status` and `data-state` draw a running step, flowing and finished edges and a ruled-out branch; a selected edge keeps the library color.
- The graph is the program: the run walks the edges level by level from the trigger, so steps that share a level run together and a new connection changes the next run.
- Motion that starts by itself can be paused, and does not start for a reader who prefers reduced motion.

See [@vflow/ui](/packages/ui/overview) for setup and the shared token contract.
