---
name: vflow
description: A quiet workbench for live flows — the docs site, the landing and the @vflow/ui canvas parts.
colors:
  brand-ink: '#1b262c'
  brand-deep: '#0f4c75'
  brand: '#3282b8'
  brand-pale: '#bbe1fa'
  doc-page: '#ffffff'
  doc-surface: '#f4f7fc'
  doc-surface-strong: '#eef0f5'
  doc-border: '#dfe1e6'
  doc-heading: '#18191d'
  doc-text: '#3b3d41'
  doc-muted: '#67696d'
  doc-link: '#1d60e2'
  canvas: 'oklch(0.985 0 0)'
  node-surface: 'oklch(1 0 0)'
  node-border: 'oklch(0.92 0.004 286.32)'
  node-foreground: 'oklch(0.141 0.005 285.823)'
  node-muted: 'oklch(0.5 0.016 285.938)'
  node-line: 'oklch(0.552 0.016 285.938)'
  group-fill: 'oklch(0.5 0.016 285.938 / 0.08)'
  accent: 'oklch(0.546 0.245 262.881)'
  success: 'oklch(0.627 0.194 149.214)'
  danger: 'oklch(0.577 0.245 27.325)'
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(2.5rem, 5.2vw, 3.5rem)'
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: '-0.04em'
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(1.7rem, 3vw, 2.25rem)'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '-0.03em'
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '34px'
    fontWeight: 700
    lineHeight: '42px'
    letterSpacing: '-0.025em'
  section:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '26px'
    fontWeight: 600
    lineHeight: '34px'
    letterSpacing: '-0.015em'
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: '26px'
  body-landing:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.6
  lead:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '1.15rem'
    fontWeight: 400
    lineHeight: 1.5
  secondary:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '0.95rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '14px'
    fontWeight: 500
    lineHeight: '20px'
  stat:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: 'clamp(1.75rem, 3vw, 2.25rem)'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.03em'
  caption:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: '0.8rem'
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
    fontSize: '14px'
    fontWeight: 400
    lineHeight: '26px'
rounded:
  control: '6px'
  button: '8px'
  surface: '10px'
  pane: '12px'
  frame: '14px'
  island: '24px'
  port: '9999px'
spacing:
  unit: '4px'
  gutter: '24px'
  column-gap: 'clamp(32px, 5vw, 64px)'
  section: 'clamp(56px, 7vw, 96px)'
components:
  button-primary:
    backgroundColor: '{colors.brand-deep}'
    textColor: '#ffffff'
    rounded: '{rounded.button}'
    height: '44px'
    padding: '0 20px'
  button-primary-hover:
    backgroundColor: '{colors.brand-ink}'
  button-secondary:
    backgroundColor: 'transparent'
    textColor: '{colors.doc-heading}'
    rounded: '{rounded.button}'
    height: '44px'
    padding: '0 20px'
  install-box:
    backgroundColor: '{colors.doc-surface}'
    textColor: '{colors.doc-heading}'
    typography: '{typography.mono}'
    rounded: '{rounded.button}'
    padding: '6px 6px 6px 16px'
  nav-tab:
    backgroundColor: 'transparent'
    textColor: '{colors.doc-muted}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: '6px 12px'
  nav-tab-active:
    backgroundColor: '{colors.doc-surface-strong}'
    textColor: '{colors.doc-heading}'
  package-row:
    backgroundColor: 'transparent'
    textColor: '{colors.doc-muted}'
    padding: '16px 0'
  demo-frame:
    backgroundColor: '{colors.canvas}'
    rounded: '{rounded.frame}'
  node:
    backgroundColor: '{colors.node-surface}'
    textColor: '{colors.node-foreground}'
    rounded: '{rounded.surface}'
  group:
    backgroundColor: '{colors.group-fill}'
    textColor: '{colors.node-foreground}'
    rounded: '{rounded.surface}'
  port:
    backgroundColor: '{colors.node-surface}'
    rounded: '{rounded.port}'
    size: '8px'
  toolbar:
    backgroundColor: '{colors.node-surface}'
    textColor: '{colors.node-foreground}'
    rounded: '{rounded.surface}'
    padding: '4px'
  edge-label:
    backgroundColor: '{colors.node-surface}'
    textColor: '{colors.node-foreground}'
    rounded: '{rounded.control}'
    padding: '4px 8px'
---

# Design System: vflow

## Overview

**Creative North Star: "The Quiet Workbench"**

The site is a plain bench and the flows are the work lying on it. The page itself is white (or near-black), set in the reader's system typeface, divided by hairlines. Color, motion and depth belong to the live flows: a node the reader can drag, a wire that draws itself, a gradient that turns. A flow stands on the page without a stage around it, or inside one thin frame, and it works before the reader has read a word.

The mood is soft and friendly, and hands-on. Soft comes from the rounded node–edge–node mark, the heavy rounded wordmark, pale blue tints and fades that settle slowly. Hands-on comes from the fact that every illustration is the real library running: the hero is a working flow, the feature rows are working flows, the docs pages open on working flows. Nothing on the page is a picture of the product.

There are three layers and each has one owner. The **shell** (navbar, sidebar, article, code) is the NgDoc theme, light and dark, untouched. The **brand** (four blues of the logo) appears only on the landing and in the lockup. The **canvas** (nodes, ports, edges, toolbars) is `@vflow/ui`: zinc neutrals and one blue accent, the same parts a consumer copies into their app.

**Key Characteristics:**

- Live flows are the only illustration; they carry all the color and motion.
- A neutral page in the system typeface, ruled by 1px hairlines, not by boxes.
- Flat at rest: no blurred shadow on a node, ever.
- One accent on the canvas, and it means interaction: selection, focus, a connection in progress.
- Light and dark are equals; every part is checked in both, and the site follows the operating system until the reader picks one.

## Colors

A neutral page, a neutral canvas, and two small families of blue that never mix: the brand's on the landing, the accent's on the canvas.

### Primary

- **Deep Harbor Blue** (`brand-deep`): the primary button of the landing, the big numbers of the stats band and the landing's own links, all in light. The darkest stop of the logo gradient.
- **Workbench Blue** (`brand`): the middle of the logo; hover border of secondary buttons and showcase cards, focus outlines on the landing. Never a fill behind white text: that pair is 4.2:1.
- **Pale Sky** (`brand-pale`): the light stop of the logo in dark; the primary button's fill, the stat numbers and the landing's own links in dark. Never a fill behind text in light.
- **Slate Ink** (`brand-ink`): the wordmark's color in light, the hover fill of the primary button in light and its text in dark. Not a text color for the page.

### Secondary

- **Signal Blue** (`accent`): the one interaction color of the canvas — a selected node's border and ring, a selected edge, the focus halo, the selection box, the resize controls, a port being dragged from, native controls inside a theme scope. In dark it lightens to `oklch(0.623 0.214 259.815)`.

### Tertiary

- **Valid Green** (`success`) and **Refused Red** (`danger`): the answer of a port while a connection is dragged over it, and an invalid field. They appear only as feedback, never as decoration.

### Neutral

- **Page White** (`doc-page`), **Mist** (`doc-surface`), **Fog** (`doc-surface-strong`): the page, then raised quiet fills (install box, code blocks), then the active tab. Dark: `#18191d`, `#212326`, `#26282c`.
- **Hairline** (`doc-border`): every rule and frame on the site. Dark: `#2c2e31`.
- **Heading Ink** (`doc-heading`), **Body Graphite** (`doc-text`), **Quiet Graphite** (`doc-muted`): headings; article text; landing paragraphs, captions, inactive tabs. Dark: `#f4f7fc`, `#cfd1d6`, `#96989d`.
- **Link Blue** (`doc-link`): links in running text. Dark: `#81adfe`.
- **Canvas** (`canvas`), **Node White** (`node-surface`), **Node Hairline** (`node-border`), **Node Ink** (`node-foreground`), **Zinc Whisper** (`node-muted`), **Zinc Line** (`node-line`), **Group Tint** (`group-fill`): the zinc family of `@vflow/ui`. The canvas sits a step below the node so a node reads as a card without a shadow. Dots of the background are quieter than secondary text, and so are resting edges and port rings (`node-line`, the same value in both themes). Dark values live in `libs/ui/src/vflow-ui.css`.

### Named Rules

**The Two Blues Rule.** Brand blues belong to the landing and the logo; Signal Blue belongs to the canvas. A brand blue never marks a selection or tints a node, and the accent never paints a button of the page. Link Blue is the shell's: it marks links in running text and nothing else. A link that stands alone on the landing is a brand blue, so the page outside its flows has one family of blue.

**The Meaning Rule.** Color inside a flow says something: a data type, a state, a kind of step. A demo is never tinted to look less gray.

**The Both Themes Rule.** A color is chosen as a pair. If it holds 4.5:1 for text, or 3:1 for a mark that carries meaning (an edge, a port ring, an icon, a focus outline), in one theme only, it is not chosen. A hairline that only divides is exempt.

## Typography

**Display Font:** the system sans (`ui-sans-serif, system-ui`, then the platform's own)
**Body Font:** the same
**Label/Mono Font:** the system monospace (`ui-monospace, SFMono-Regular, Menlo`)

**Character:** No webfont is loaded anywhere; the site looks native on every machine and the hierarchy is made with weight, size and tight tracking alone. The only drawn letters are the wordmark (Nunito Black, shipped as outlines in the lockup SVG), whose roundness echoes the mark.

### Hierarchy

- **Display** (700, `clamp(2.5rem, 5.2vw, 3.5rem)`, 1.02, -0.04em): the landing headline and the heading of its closing section, nowhere else; balanced when it takes two lines.
- **Headline** (700, `clamp(1.7rem, 3vw, 2.25rem)`, 1.1, -0.03em): landing section titles.
- **Title** (700, 34px/42px, -0.025em): the h1 of a docs page.
- **Section** (600, 26px/34px, -0.015em): the h2 of a docs page.
- **Body** (400, 16px/26px): article text. On the landing 1.0625rem (17px)/1.6 in Quiet Graphite.
- **Lead** (400, 1.15rem/1.5, at most 26rem wide, Quiet Graphite): the paragraph under a Display heading, in the hero and in the closing section. In the hero its first word, the name vflow, is 600 in Heading Ink: the one place the page says what the product is called in text.
- **Secondary** (0.95rem; 600 for buttons and package names, 400/1.5 for descriptions): everything on the landing between body and caption: buttons, the install command, package and showcase descriptions, stat labels, footer links. The landing has no other size between Caption and Body.
- **Label** (500, 14px/20px): section tabs and sidebar items (600 when active).
- **Stat** (700, `clamp(1.75rem, 3vw, 2.25rem)`, tabular figures): the numbers band.
- **Caption** (400, 0.8rem, Quiet Graphite): the line under a code block and the note under the install command.
- **Mono** (400, 14px in docs text, 0.8125rem in code blocks; on the landing 0.95rem for the install command and, at 600, package names, 0.8rem for the command of a package row): commands, package names, inline code.

Inside a node the text is the application's: `@vflow/ui` parts inherit typeface and size. The demos use 13px for a node's text and 12px for its meta.

### Named Rules

**The No Webfont Rule.** The site sets nothing but system stacks. Personality comes from the wordmark and from the flows.

**The Tight Heads Rule.** Tracking tightens as size grows: -0.04em at display, -0.03em at headline, -0.025em at title, none at body.

**The Rem Rule.** Text sizes on the landing are in rem, code blocks included, so the page follows the font size the reader has set in the browser. Text inside a flow stays in px: it belongs to the canvas, which has its own zoom.

## Layout

The landing is one centered column of at most 1080px with a 24px gutter (16px under 640px); the navbar is narrowed to the same edges. A section spans the window and draws a hairline under itself; its content sits in the column. Sections are two columns of 5 and 7 parts (5 and 6 in the hero) with a `clamp(32px, 5vw, 64px)` gap and `clamp(56px, 7vw, 96px)` of vertical padding. The heading is always in the left column and the flow in the wide one, so every heading starts at the same edge. The stats band is the one centered row: equal columns, each number centered in its own. The feature rows are one group: no hairline between them and one measure of vertical padding instead of two. Text starts at the top of whatever is beside it, and beside a flow taller than itself it stays in view under the navbar while the flow scrolls by. Code on the landing is shown whole; only the page scrolls. Under 900px everything is one column; showcase cards go to one column under 520px. A scene too wide to read on a phone keeps its width under 600px and its frame scrolls sideways. The page ends as it begins: the closing heading is set at Display size on a row of its own, with a lead paragraph in the left column and the two buttons and the install command in the wide one under it. That section alone has half as much vertical padding again (`clamp(84px, 10.5vw, 144px)`).

The hero's canvas is the whole section: the copy is an island over it and the nodes open in the right column, but can be pushed anywhere.

Docs pages are NgDoc's three columns: a 288px sidebar, the article, and an "on this page" rail, up to 1440px.

On the canvas everything sits on a 4px unit: paddings are 1–3 units, control heights 24/28/32px, the background is dots at a 20px gap, and a demo flow is at most 520px tall on the landing.

## Elevation & Depth

Flat by default. Depth is stated by a step of lightness and a hairline: the canvas is a shade below the node, a group is a 10% tint, the page's quiet fills are Mist and Fog. Blur is reserved for the few things that float above the canvas.

### Shadow Vocabulary

- **Node edge** (`box-shadow: 0 1px 0 oklch(0 0 0 / 0.04)`): a 1px unblurred line under a node. A blurred shadow is re-rasterized on every zoom step for every node, so it is not used.
- **Floating** (`box-shadow: 0 4px 16px oklch(0 0 0 / 0.12), 0 0 0 0.5px oklch(0 0 0 / 0.08)`): toolbars and viewport controls, over an 85% surface with a 20px backdrop blur.
- **Selection ring** (accent border plus a 1px accent ring, no gap): a selected node or group. Painted under the content so ports stay on top.
- **Port halo** (1px ring in the state color plus a 4px ring at 28%): a port that is hovered, dragged from, valid or refused. A box-shadow, so the port's box does not change.
- **Hero island** (page color at 55% with a 6px backdrop blur): the hero copy, so a node dragged behind it does not mix with the text.
- **Hero glow**: the gradient node casts its two colors on the page as a soft shadow. The one decorative light on the site, and it is the output of the flow.

### Named Rules

**The No Blur On Nodes Rule.** A node at rest has no blurred shadow. Only a floating layer may blur, and there is one per flow, not one per node.

## Shapes

Soft, not round. Corners are concentric: a control is 6px, and the surface that wraps it at one 4px unit is 10px. The page uses a slightly larger family: 8px for buttons, the install box and icon tiles; 12px for a docs demo pane; 14px for a landing frame; 24px for the hero island. Ports are 8px circles with a 1.5px ring. Edges are 2px lines with round joins; a dash (`4 4` in demos, `6 6` in the hero) means "in progress" or "carrying a value". Every frame and every rule between rows is a 1px hairline; nothing has a thick border, and no frame is drawn on one side only.

## Components

### Buttons

- **Shape:** softly squared (8px), 44px tall, 20px side padding, 0.95rem/600.
- **Primary:** Deep Harbor Blue fill, white text; hover darkens to Slate Ink. In dark it is the lightest control on the page: Pale Sky fill, Slate Ink text, white on hover.
- **Secondary:** no fill, Hairline border, Heading Ink text; hover turns the border Workbench Blue.
- **Focus:** a 2px Workbench Blue outline at a 2px offset, on every interactive thing on the landing.
- **Copy button:** text only (0.85rem, Quiet Graphite) inside the install box; hover fills Fog.

### Cards / Containers

- **Demo frame:** 14px corners, Hairline border, canvas fill, a flow inside and, optionally, its code flush under a hairline with a caption.
- **Package row:** a ruled list, one link per row with a Hairline above it and 16px of vertical padding: the package name in mono with its install command in Caption mono at the other end, and one sentence under them. No icon, no fill. Hover: the name is underlined.
- **Showcase card:** a 16:10 screenshot (10px corners, Hairline border) over the project's name and what it is. Hover: Workbench Blue border on the screenshot.

### Inputs / Fields

- **Install box:** Mist fill, Hairline border, 8px corners; a mono command and the copy button, with the Angular version it needs as a caption under it.
- **Search, sidebar, table of contents, code blocks:** NgDoc's own, unchanged.

### Navigation

- **Section tabs:** 14px/500 text in Quiet Graphite, 6px corners; hover fills Mist; the current tab is Fog with Heading Ink text.
- **Sidebar item:** 14px; the current page is 600 weight on a pale blue fill with 8px corners.
- **Lockup:** the mark and wordmark as one SVG, 28px tall, one file per theme.

### Canvas parts (`@vflow/ui`)

- **Node:** Node White card, Node Hairline border, 10px corners, the 1px node edge. Header in semibold over a half-strength separator. Selected: accent border and ring.
- **Group:** the same shape with the Group Tint fill instead of a surface.
- **Port:** an 8px ring in Zinc Whisper on Node White, filled once connected. Hover and drag states use the halo; green when a drop is valid, red when refused. Its pointer target extends along the node's side and inward, never outward.
- **Edge and connection line:** 2px Zinc Whisper; accent when selected. They share one look.
- **Edge label:** a small 6px-cornered chip, Node White with a hairline, 12px text.
- **Toolbar and viewport controls:** the floating material; 28px square icon buttons without a fill at rest, tinted on hover.
- **Demo controls** (`demo-kit`): 24/28px buttons, select, input, slider and tinted badges that stand in for a consumer's design system. They are not part of `@vflow/ui`.

### Motion

A flow fades in over 300ms with a strong ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`) once it has laid itself out; state changes take 150ms. The hero enters once: its nodes fly in from beyond the right edge of the screen (600ms each, 60ms apart, a strong ease-out), in the formation they land in and the controls ahead of the gradient, so no node passes over another; then three wires draw themselves, 500ms each. A press or a key ends it. A node is moved by an entrance only through its own position, as a drag would move it, never by a CSS transform or scale, because handles are measured on screen. A chart that changes shape changes its color over the same 300ms. All of it is off under reduced motion: the hero is there wired from the first frame.

## Do's and Don'ts

### Do:

- **Do** illustrate with a working flow. Keep it small and about one idea.
- **Do** keep landing content inside the 1080px column and start text at the top of what sits beside it.
- **Do** use the brand blues on the landing and the single accent on the canvas, and nowhere else.
- **Do** check every new color and state in light and in dark, and in forced colors for canvas parts.
- **Do** give every interactive element a visible 2px focus outline at an offset.
- **Do** keep corners concentric: a wrapper's radius is its child's plus the gap.
- **Do** respect reduced motion in every animation.

### Don't:

- **Don't** put a blurred shadow on a node at rest.
- **Don't** load a webfont or set the wordmark's typeface as text.
- **Don't** add color to a demo for decoration; color in a flow carries a type, a state or a role.
- **Don't** add a palette, icon tile, badge or button to `@vflow/ui`; those are the consumer's design system.
- **Don't** scale or translate nodes in an entrance animation.
- **Don't** put on the landing what does not help someone decide to adopt (version tables). The one line under the install command that names the Angular version it needs is the exception.
- **Don't** restyle NgDoc's own parts (sidebar, search, code blocks); the shell stays the stock theme.
