<style>
  .post-author { display: flex; align-items: center; gap: 12px; margin: 16px 0 24px; }
  .post-author img { width: 40px; height: 40px; border-radius: 50%; }
  .post-author-name { display: block; font-weight: 600; color: var(--ng-doc-heading-color); }
  .post-author time { display: block; font-size: 0.875em; color: var(--ng-doc-text-muted); }
  .post-cover { display: block; width: 100%; height: auto; margin: 8px 0 24px; border-radius: 12px; }
  .post-cover-dark, [data-vui-theme='dark'] .post-cover-light { display: none; }
  [data-vui-theme='dark'] .post-cover-dark { display: block; }
</style>

<img class="post-cover post-cover-light" src="assets/blog/cover-light.png" alt="vflow: two color nodes and an angle node wired into a gradient node" width="1800" height="959" />
<img class="post-cover post-cover-dark" src="assets/blog/cover-dark.png" alt="" width="1800" height="959" />

<div class="post-author">
  <img src="https://github.com/artem-mangilev.png?size=80" alt="" width="40" height="40" />
  <div>
    <span class="post-author-name">Artem Mangilev</span>
    <time datetime="2026-12-10">December 10, 2026</time>
  </div>
</div>

3.0 was supposed to be tiny: fix a few old Safari bugs and ship. Instead, the more I dug, the more I found things that
just didn't feel right anymore, and I kept rewriting. Six months and 400+ commits later, almost every line is new, and
vflow is no longer one library but a family: the core, a UI kit and official extensions. And it's finally out.

## A brand new renderer

In 2.x the whole flow was one big SVG, and every node was HTML put inside it with `foreignObject`. It was handy:
nodes and edges lived in the same coordinates, and one transform moved and zoomed everything.

But Safari never liked it. Use positioning, a transform or an animation inside a node, and Safari would draw it in the
wrong place. Some of you even kept a simpler version of your nodes just for Safari.

In 3.0 `foreignObject` is gone. Nodes are plain HTML now, and SVG is used only where it makes sense: for edges, the
connection line, the background and the minimap. If something works on a regular page, it now works inside a node
too. In every browser.

## Zero dependencies and reduced bundle size

vflow used d3 for pan, zoom and drag from the very beginning. Over time it started to get in the way. `d3-zoom` alone
brings eight more d3 packages with it. And d3 handles mouse and touch in its own way, so it was hard to make it play
nice with nodes, handles and resizing.

So I replaced it with my own gestures built on Pointer Events. Pan, zoom, pinch, drag, connect and resize now all work
the same way, with a mouse, a finger or a pen. Try zooming with the wheel and see how smooth it is. And the core now
needs nothing but Angular and rxjs.

The bundle got smaller too: the core now adds about 15% less to your app than 2.x did together with d3.

## A truly headless core

As I said, vflow is now a family of libraries. `ngx-vflow` is still the core, but it doesn't draw default nodes and
edges anymore. Every node and edge is your own template or component. Sounds like more work? Not really, because...

## vflow now has its own Tailwind-based UI kit

Yes, vflow now has its own [UI kit](/packages/ui/overview), so you get a nice-looking flow right away. I know what
you're thinking: "Nice is a matter of taste, and I don't want to fight someone else's styles." You won't have to.
[`@vflow/cli`](/packages/cli) copies the kit right into your project. The code is yours, so change whatever you want
once the defaults stop working for you. You'll need Tailwind CSS v4 for it.

## Official extensions

Some things are great to have in a flow, but they're too big for the core or need extra dependencies. That's what
extensions are for. Here's what you can use today, and there's more to come:

- [`@vflow/routing`](/packages/routing): edges that go around nodes instead of through them.
- [`@vflow/auto-size`](/packages/auto-size): groups that grow with their children. Drag a child past the edge of its
  group, and the group grows to fit it. It can also shrink back.
- [`@vflow/layout`](/packages/layout): automatic layout with dagre, ELK, d3-force or d3-hierarchy. Pass the options
  the engine understands, and the extension takes care of the rest, even animating the nodes into place.

## Accessibility

Let's be honest: 2.x had no accessibility at all. 3.0 changes that. You can now use the whole flow with just a
keyboard, and screen readers understand it too.

- **Focus.** Press Tab to move through nodes and edges.
- **Keyboard.** Select, move, delete, pan and zoom without a mouse. You can change any shortcut.
- **Screen readers.** They read out each node and edge: its name, whether it's selected and which keys work on it.
- **Announcements.** Keyboard actions are spoken out loud, like "Draft selected" or "Zoom 120%".
- **Translation.** All labels can be translated with `withAccessibility()`.

Connecting and resizing still need a mouse for now. More in
[Accessibility](/docs/interactions/accessibility).

## Performance

[Virtualization](/docs/performance/virtualization) works differently now. 2.x destroyed a node when it left the view,
created it again when it came back, and drew boxes on a canvas in between. 3.0 creates a node the first time you get
to it, and then only hides it.

On the same graph, 3.0 wins here:

- **Loading.** 10,000 nodes show up in 0.45 s instead of 3 s.
- **Panning.** It takes 1.5 to 3 times less work, and the gap grows with the graph.
- **Real nodes at any zoom.** No more boxes in place of your nodes.

And loses here:

- **Zooming far out.** Creating thousands of real nodes costs about five times more than drawing boxes. Set `minZoom`
  so the view never holds that many.
- **Memory.** Every node you've been to stays in memory: about a quarter more after a walk around 10,000 nodes.

## New docs and app examples

The docs got a redesign, and every page is now prerendered on the server, so it opens fast.

There are also new examples:

- **Applications.** Bigger demos that look and work like real products: a [Workflow](/examples/applications/workflow)
  that runs tickets through its branches, an [Image pipeline](/examples/applications/pipeline) where pictures flow
  along the edges, an [ERD and schema mapping](/examples/applications/erd-schema-mapping) editor and a
  [Relationships map](/examples/applications/relationships-map) of teams and people.
- **Recipes.** Short answers to "how do I…": [undo and redo](/examples/recipes/undo-redo),
  [copy and paste](/examples/recipes/copy-paste), [a context menu](/examples/recipes/context-menu),
  [drag and drop nodes](/examples/recipes/drag-and-drop-nodes) and more.

{{ NgDocActions.demo("ApplicationsCarouselComponent", { container: false }) }}

## Working with AI

Ask an AI agent to build a flow, and it will most likely write 2.x code: that's what most of the internet knows. To
fix that, `ngx-vflow` now ships its docs as an agent skill: the guides, the examples and the code of every demo, for
the exact version you have installed.

Run this once in your project:

```bash
npx @vflow/cli agents
```

It tells Claude Code, Codex, Cursor and Copilot where the skill is, so they read it before writing vflow code. More
in [Working with AI](/docs/getting-started/working-with-ai).

## What else is new

- **Configuration in one place.** Set up all your flows at once with `provideVflow()`: for the whole app, a route or
  a component. [Configuration](/docs/getting-started/configuration)
- **A smarter alignment helper.** Nodes now snap while you drag them: to other nodes, to equal gaps and to straight
  edges. [Alignment helper](/docs/viewport/snapping)
- **Your own content.** Pin controls to a corner with `vPanel`, or put notes right on the canvas with `vPortal`.
  [Panel](/docs/viewport/panel), [Content on the canvas](/docs/viewport/portal)
- **A new minimap.** Style it with CSS, and click or drag on it to move around. [Minimap](/docs/viewport/minimap)
- **Handles anywhere.** Any element can be a handle, even a whole node. [Handles](/docs/handles/handles)
- **Graph operations and geometry.** Ready-made helpers for common edits and for finding where things are.
  [Graph operations](/docs/graph/graph-operations), [Geometry utilities](/docs/graph/geometry-utilities)
- **Edge components.** Edges can be components now, just like nodes.
  [Edge components](/docs/edges/rendering#edge-components)
- **A graph you can save as JSON.** Register components and curves by key, and your nodes and edges become plain
  data. [Persisting a graph](/examples/recipes/persisting-graph)

## Upgrading

3.0 is a big release, so yes, upgrading will take some work. Here's what to expect:

- You'll need Angular 20 or later.
- Remove the d3 packages. vflow doesn't need them anymore.
- Selectors and classes got new names with the `v` prefix, like `vNode` instead of `nodeHtml`.
- The core doesn't draw nodes and edges anymore. Write your own, or take them from the UI kit.

The [migration guide](/docs/getting-started/migration) lists every breaking change, mostly as simple "old → new"
tables. Go through it from top to bottom, and you'll be fine.

## What's next

3.0 is just the start. Here's what I'm working on next:

- a BPMN extension, for building BPMN diagrams on top of vflow;
- an extension for creating nodes by drag and drop;
- a code playground in the docs, so you can try things right on the page. It's based on
  [mimic](https://www.mimicjs.com/) (which I built myself, btw).

A big thank you to everyone who reported bugs, sent pull requests and kept using vflow while I was rewriting it.
Give 3.0 a try, and if something breaks or feels wrong, tell me on [GitHub](https://github.com/vflowjs/vflow).
And if vflow saves you time, you can support its development on [Patreon](https://www.patreon.com/ArtemMangilev).
