import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  makeStateKey,
  signal,
  StateKey,
  TransferState,
  Type,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { media } from '@docs/shared';
import { NgDocCodeComponent, NgDocCodeHighlighterDirective, NgDocHighlighterService } from '@ng-doc/app';
import { provideVflow, withSettings } from 'ngx-vflow';
import { timeout } from 'rxjs';
import { AllFeaturesDemoComponent } from '../categories/examples/feature-overview/demo/all-features-demo.component';
import { SHOWCASE_PROJECTS } from '../showcase/projects';
import { FirstFlowComponent } from './first-flow.component';
import { HeroFlowComponent } from './hero-flow.component';
import { ServiceNodeFlowComponent } from './service-node-flow.component';

interface Feature {
  title: string;
  text: string;
  link: string;
  linkText: string;
  /** What the live flow next to the text is, for assistive technology. */
  demoLabel: string;
  demo: Type<unknown>;
  /** The height of the demo as a utility: the frame has it before the flow is created, so the swap moves nothing. */
  demoHeight: string;
  /** Source shown under the flow, where the amount of code is the point. */
  code?: { caption: string; text: string };
  /** The flow takes the whole column, under the text: for a scene too large for a half of it. */
  wide?: boolean;
}

interface Package {
  name: string;
  text: string;
  link: string;
  install: string;
}

interface Stat {
  value: string;
  label: string;
  link: string;
}

const INSTALL_COMMAND = 'npm i ngx-vflow';
/** The numbers of the prerendered page, on their way from the build to the browser. */
const STARS = makeStateKey<string>('landing.stars');
const DOWNLOADS = makeStateKey<string>('landing.downloads');
/** A service that does not answer in this time has no number: the prerender of the page does not wait longer. */
const STATS_TIMEOUT = 5000;
/** Holds the line of a number that is still loading. */
const LOADING = '\u00a0';

/** The template of `FirstFlowComponent` without its CSS classes, the zoom buttons and the initial `fitView()`. */
const FIRST_FLOW_TEMPLATE = `<vflow [nodes]="nodes" [edges]="edges()" (connect)="connect($event)">
  <div *vNode="let ctx of nodes">
    <span vHandle handleType="target" position="left"></span>
    {{ ctx.data().label }}
    <span vHandle handleType="source" position="right"></span>
  </div>

  <svg:g *vEdge="let ctx">
    <svg:path [attr.d]="ctx.path()" />
  </svg:g>
</vflow>`;

/** What `ServiceNodeFlowComponent` draws its node with, without the CSS classes, the ports and the labels. */
const SERVICE_NODE_OUTLINE = `<article *vNode="let ctx of nodes">
  @let data = ctx.data();
  @let ms = latency(data.replicas);

  <header>
    {{ data.name }} <small>{{ data.region }}</small>
    <span>{{ ms > 200 ? 'Slow' : 'Healthy' }}</span>
  </header>

  <p>p95 latency <b>{{ ms }} ms</b></p>
  <svg viewBox="0 0 264 56"><path [attr.d]="line(ms)" /></svg>

  <footer>
    Replicas
    <button (click)="scale(-1)">−</button>
    <output>{{ data.replicas }}</output>
    <button (click)="scale(+1)">+</button>
  </footer>
</article>`;

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgComponentOutlet,
    NgTemplateOutlet,
    RouterLink,
    NgDocCodeComponent,
    NgDocCodeHighlighterDirective,
    HeroFlowComponent,
  ],
  // The wheel over a flow scrolls the page, and so does a finger on its canvas: a flow below the hero is zoomed with
  // its buttons, and panned with a mouse or a trackpad.
  providers: [
    provideVflow(withSettings({ zoomOnScroll: false, zoomOnPinch: false, panOnDrag: media('(pointer: fine)') })),
  ],
})
export class LandingComponent {
  protected readonly installCommand = INSTALL_COMMAND;
  /**
   * Whether the code can be highlighted. The highlighter is loaded when the code block comes into view; until then the
   * code is shown plain in a block of the same size.
   */
  protected readonly highlighted = inject(NgDocHighlighterService).ready;
  protected readonly projects = SHOWCASE_PROJECTS;

  protected readonly features: Feature[] = [
    {
      title: 'Simple initial setup',
      text: 'One package and one short template make a working editor. Dragging, panning, zooming, selection, connecting handles and keyboard navigation all come from the core library, built on Angular signals and structural templates. Try them on this flow.',
      link: '/docs/getting-started/quickstart',
      linkText: 'Read the quickstart',
      demoLabel: 'Live flow from the quickstart: three nodes you can drag and connect',
      demo: FirstFlowComponent,
      demoHeight: 'h-80',
      code: {
        caption: 'The template of this flow, without its CSS classes and zoom buttons',
        text: FIRST_FLOW_TEMPLATE,
      },
    },
    {
      title: 'A node belongs to you',
      text: 'A node is an Angular template or component: your HTML, your CSS, your data.',
      link: '/docs/nodes/rendering',
      linkText: 'Read about rendering nodes',
      demoLabel: 'Live flow: one node that shows a service; add or remove a replica',
      demo: ServiceNodeFlowComponent,
      demoHeight: 'h-90',
      code: {
        caption: 'This node in outline: plain HTML, an SVG chart and two buttons',
        text: SERVICE_NODE_OUTLINE,
      },
    },
    {
      title: 'The parts of an editor are included',
      text: 'A minimap, background patterns, a node toolbar, a resizer, alignment guides, snapping to a grid, a selection box and keyboard shortcuts come with the core package. Each is opt-in.',
      link: '/examples/feature-overview',
      linkText: 'Open this example with its code',
      demoLabel: 'Live flow: a small order workflow with notes that point at the toolbar, a group and the edges',
      demo: AllFeaturesDemoComponent,
      demoHeight: 'h-130',
      wide: true,
    },
  ];

  protected readonly packages: Package[] = [
    {
      name: '@vflow/ui',
      text: 'Node cards, ports, groups and edges with light and dark themes, copied into your workspace.',
      link: '/packages/ui/overview',
      install: 'npx @vflow/cli ui',
    },
    {
      name: '@vflow/layout',
      text: 'Automatic layout with dagre, ELK and d3 behind one function.',
      link: '/packages/layout',
      install: 'npm i @vflow/layout',
    },
    {
      name: '@vflow/routing',
      text: 'Edges that find their way around nodes.',
      link: '/packages/routing',
      install: 'npm i @vflow/routing',
    },
    {
      name: '@vflow/auto-size',
      text: 'Parent nodes that grow around their children while you drag.',
      link: '/packages/auto-size',
      install: 'npm i @vflow/auto-size',
    },
  ];

  /** Stars of the repository and downloads of the last month: `undefined` while loading, `null` when that failed. */
  private readonly stars = signal<string | null | undefined>(undefined);
  private readonly downloads = signal<string | null | undefined>(undefined);

  /** The band under the hero; a number that could not be loaded is not shown. */
  protected readonly stats = computed<Stat[]>(() => {
    const loaded = (value: string | null | undefined, label: string, link: string): Stat[] =>
      value === null ? [] : [{ value: value ?? LOADING, label, link }];

    return [
      ...loaded(this.downloads(), 'Downloads a month', 'https://www.npmjs.com/package/ngx-vflow'),
      ...loaded(this.stars(), 'GitHub stars', 'https://github.com/artem-mangilev/ngx-vflow'),
    ];
  });
  protected readonly copyLabel = signal('Copy');

  constructor() {
    const http = inject(HttpClient);
    const state = inject(TransferState);
    const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
    // The build asks while it prerenders the page and hands the numbers to the browser with the page, so a reader
    // asks neither service. The browser asks only where the page was not prerendered, or the build got no answer.
    // The numbers are handed over by hand: Angular does not carry over a response that sets a cookie, as npm's does.
    const load = (
      url: string,
      pick: (body: Record<string, unknown>) => unknown,
      target: typeof this.stars,
      key: StateKey<string>,
    ) => {
      const prerendered = state.get(key, null);

      if (prerendered !== null) return target.set(prerendered);

      http
        .get<Record<string, unknown>>(url, { transferCache: false })
        .pipe(timeout(STATS_TIMEOUT), takeUntilDestroyed())
        .subscribe({
          next: (body) => {
            const value = pick(body);
            const text = typeof value === 'number' ? compact.format(value) : null;

            target.set(text);
            if (text !== null) state.set(key, text);
          },
          error: () => target.set(null),
        });
    };

    load(
      'https://api.github.com/repos/artem-mangilev/ngx-vflow',
      (body) => body['stargazers_count'],
      this.stars,
      STARS,
    );
    load(
      'https://api.npmjs.org/downloads/point/last-month/ngx-vflow',
      (body) => body['downloads'],
      this.downloads,
      DOWNLOADS,
    );
  }

  /** Without a clipboard, or when the browser refuses it, the command is selected for the reader's own copy key. */
  protected copyInstallCommand(command: HTMLElement): void {
    const say = (label: string) => {
      this.copyLabel.set(label);
      setTimeout(() => this.copyLabel.set('Copy'), 2000);
    };

    (navigator.clipboard?.writeText(INSTALL_COMMAND) ?? Promise.reject()).then(
      () => say('Copied'),
      () => {
        getSelection()?.selectAllChildren(command);
        say(/Mac|iP(hone|ad)/.test(navigator.platform) ? 'Press ⌘C' : 'Press Ctrl+C');
      },
    );
  }
}
