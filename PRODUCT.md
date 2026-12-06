# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Angular product engineers who embed a node-based editor or interactive diagram in their own application: workflow and agent builders, data and image pipelines, ER diagrams, relationship maps. They work inside an existing Angular app with its own design system, and they come to the docs to get a first flow on screen, then return while building to look up one feature at a time.

Developers comparing Angular flow libraries reach the same site, but the design serves the builder first.

## Product Purpose

vflow is a set of Angular libraries for building node-based editors and interactive diagrams: the core, npm package `ngx-vflow`, and the `@vflow/*` packages around it. The core gives an Angular app a canvas with nodes, edges and handles plus the editing behaviour such an editor needs, so a team writes its domain nodes instead of the graph engine. Success is a developer getting a working editor from a short template and then shaping every node to their own product without fighting the library.

## Positioning

- **Angular-native:** built for modern Angular (v20+ in 3.x): signal inputs, structural `*vNode` / `*vEdge` templates, `provideVflow(...)` features. Not a port of a React or framework-agnostic engine.
- **Headless:** nodes, edges and handles are the app's own templates and components: "your HTML, your CSS, your data".
- **Complete core, focused packages:** dragging, connecting and validation, reconnection, selection, resize, snap and alignment, deletion, keyboard shortcuts, subflows, pan/zoom/fit, minimap, panels and accessibility come in the core; edge routing (`@vflow/routing`), automatic layout (`@vflow/layout` with dagre, ELK, d3-force) and growing parent nodes (`@vflow/auto-size`) are separate packages.

## Operating Context

- Install: `npm i ngx-vflow`; optional styled parts via `npx @vflow/cli ui`, which copies `@vflow/ui` into the app for the consumer to own and edit. `npx @vflow/cli agents` points coding agents at the skill that ships in `ngx-vflow`.
- Docs site: ngx-vflow.org (`apps/docs`, NgDoc, prerendered) with Docs, Examples, Packages and Showcase sections and a landing page on `/`.
- Community: questions on Discord, bugs and ideas on GitHub Issues.
- Compatibility: 3.x needs Angular 20+, 2.x Angular 19.2+, 1.x Angular 17.3+, 0.x Angular 16.2+.

## Capabilities and Constraints

- `@vflow/ui` ships graph primitives only (node and group shells, ports, edges, the connection line, canvas chrome). Color by meaning, typography, icons, badges and buttons belong to the consumer's design system.
- The core is styled through `--v-*` tokens and `v`-prefixed selectors and data attributes; `@vflow/ui` uses the `vui` prefix and `--vui-*` roles.
- Undecided: renaming the `ngx-vflow` package, imports, page titles or domain to `vflow`.

## Brand Commitments

- Name: **vflow** in the logo and in new brand-facing copy; `ngx-vflow` stays the npm package name and is not renamed without a decision.
- The core should read as one family with Vflow Studio and the `@vflow/*` packages.
- Existing assets: the node–edge–node mark and the vflow wordmark (`apps/docs/src/assets/logo.svg`, `lockup.svg`, `lockup-dark.svg`, `og.png`, `apple-touch-icon.png`) and the README covers (`.github/readme/cover-light.png`, `cover-dark.png`).
- License: MIT.

## Evidence on Hand

- Showcase projects (`apps/docs/src/app/showcase/projects.ts`): Google ADK Web (Visual Builder) and Microcks (live traces graph).
- GitHub stars and npm downloads, loaded live on the landing.
- No testimonials, case studies, benchmarks, pricing or paid tier exist. Do not invent them.

## Product Principles

1. The developer owns the look. The library provides behaviour and graph primitives; it never imposes a palette or a component set the app would have to override.
2. Little code, sensible defaults. A first flow should work from a short template, and every default should be one the user would have chosen.
3. Every addition must earn its place. No API, option or part for one demo's convenience when existing selectors or templates already do the job.
4. Show, don't claim. Demos are small, single-idea and real; the landing carries only what helps someone decide to adopt.

## Accessibility & Inclusion

Nodes and edges are reachable from the keyboard and labeled for screen readers; the docs and demos must not regress that. Respect reduced motion in every animation.
