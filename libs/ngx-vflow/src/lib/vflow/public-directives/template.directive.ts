/* eslint-disable @typescript-eslint/no-unused-vars -- Angular template context guards use parameters only in type predicates. */
import { Directive, TemplateRef, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { ConnectionContext, EdgeContext, NodeContext } from '../interfaces/template-context.interface';
import { EdgeLabelOrient, EdgeLabelPosition } from '../interfaces/edge-label.interface';
import { EdgeComponent } from '../components/edge/edge.component';
import { Edge } from '../interfaces/edge.interface';
import { Node } from '../interfaces/node.interface';

/**
 * Presentation of every edge without a `component`, drawn inside the edge SVG. Use the structural form on one root
 * SVG element; use the long form when the template has several roots, such as a label next to the group, or starts
 * with control flow:
 *
 * ```html
 * <svg:g *vEdge="let ctx">
 *   <svg:path [attr.d]="ctx.path()" />
 * </svg:g>
 *
 * <ng-template let-ctx vEdge>
 *   <svg:g><svg:path [attr.d]="ctx.path()" /></svg:g>
 *   <span *vEdgeLabel>{{ ctx.data().label }}</span>
 * </ng-template>
 * ```
 *
 * When the presentation starts with an `<svg:g>`, the flow draws the transparent interaction stroke of the edge as
 * the first child of that group, so listeners and `:hover` on the group see the whole clickable area. A presentation
 * that starts with another element or with control flow gets the stroke in the edge host: a click still selects the
 * edge. The host group of an edge component always holds the stroke.
 *
 * `of` names the edges the template renders, so that `ctx.data()` has their data type; it is read by the type
 * checker only. Without it `ctx` is an `EdgeRef<any>`.
 *
 * ```html
 * <svg:g *vEdge="let ctx; of: edges()">{{ ctx.data().weight }}</svg:g>
 * <ng-template let-ctx vEdge [vEdgeOf]="edges()">…</ng-template>
 * ```
 *
 * Several templates draw different edges: `when` takes the edge data and picks the template, the first one whose
 * `when` passes in declaration order, else the one without `when`. A type guard narrows `ctx.data()` to its type.
 * An edge no template picks has no presentation.
 *
 * ```html
 * <svg:g *vEdge="let ctx of edges; when: isFlow">{{ ctx.data().rate }}</svg:g>
 * <svg:path *vEdge="let ctx" [attr.d]="ctx.path()" />
 * ```
 */
@Directive({
  standalone: true,
  selector: 'ng-template[vEdge]',
})
export class VflowEdgeTemplateDirective<T = any, U extends T = T> {
  public readonly templateRef = inject<TemplateRef<EdgeContext<U>>>(TemplateRef);

  /** Type witness: the edges the template renders. The flow never reads it. */
  public readonly vEdgeOf = input<readonly Edge<T>[]>();

  /** Picks the edges this template draws by their data; a type guard narrows the data type of the context. */
  public readonly vEdgeWhen = input<((data: T) => data is U) | ((data: T) => boolean)>();

  static ngTemplateContextGuard<T, U extends T>(
    dir: VflowEdgeTemplateDirective<T, U>,
    ctx: unknown,
  ): ctx is EdgeContext<U> {
    return true;
  }
}

@Directive({
  standalone: true,
  selector: 'ng-template[vConnection]',
})
export class VflowConnectionTemplateDirective {
  public readonly templateRef = inject<TemplateRef<ConnectionContext>>(TemplateRef);

  static ngTemplateContextGuard(dir: VflowConnectionTemplateDirective, ctx: unknown): ctx is ConnectionContext {
    return true;
  }
}

/**
 * Label of the edge whose presentation declares it. The flow renders the template in its HTML label layer at the
 * `start`, `center` or `end` point of the edge path, so the content closes over the edge context or component state.
 *
 * Use the structural form on one element, without a value for the center; use the long form for several elements:
 *
 * ```html
 * <span *vEdgeLabel>Center</span>
 * <span *vEdgeLabel="'end'">End</span>
 * <ng-template vEdgeLabel="start"><b>Start</b> label</ng-template>
 * ```
 *
 * `orient: 'path'` turns the label along the path at its point, kept readable left to right:
 *
 * ```html
 * <span *vEdgeLabel="'center'; orient: 'path'">Along the curve</span>
 * <ng-template vEdgeLabel="end" vEdgeLabelOrient="path">…</ng-template>
 * ```
 *
 * Declare it next to the SVG presentation of the edge, never inside an `svg:*` element: Angular compiles the children
 * of a template inside SVG in the SVG namespace, and such content does not render in the HTML layer.
 */
@Directive({
  standalone: true,
  selector: 'ng-template[vEdgeLabel]',
})
export class VflowEdgeLabelTemplateDirective {
  private templateRef = inject<TemplateRef<void>>(TemplateRef);
  private edge = inject(EdgeComponent);

  /** Point of the path where the label renders. The directive without a value means `center`. */
  public readonly vEdgeLabel = input<EdgeLabelPosition, EdgeLabelPosition | '' | null | undefined>('center', {
    transform: (position) => position || 'center',
  });

  /** `horizontal` keeps the label level; `path` turns it along the path, when the curve provides the angle. */
  public readonly vEdgeLabelOrient = input<EdgeLabelOrient, EdgeLabelOrient | null | undefined>('horizontal', {
    transform: (orient) => orient ?? 'horizontal',
  });

  constructor() {
    effect((onCleanup) => {
      const position = this.vEdgeLabel();
      const orient = this.vEdgeLabelOrient();
      const model = this.edge.model();

      // Of several labels declared at one position the last one wins.
      untracked(() =>
        model.labelTemplates.update((templates) => ({
          ...templates,
          [position]: { template: this.templateRef, orient },
        })),
      );

      onCleanup(() =>
        model.labelTemplates.update((templates) => {
          if (templates[position]?.template !== this.templateRef) {
            return templates;
          }
          const rest = { ...templates };
          delete rest[position];
          return rest;
        }),
      );
    });
  }
}

/**
 * A marker shape of the application, by type. The flow renders one `<marker>` element per distinct marker of that
 * type, with the size and orientation the marker asks for and the stroke of the edge; the template is the shape
 * inside it. Draw in the viewBox `-10 -10 20 20` with the tip vertex at `x = -1`, so that the stroke ends at `0`,
 * and the body towards negative `x`; give `fill="none"` or `fill="context-stroke"` yourself, stroke properties
 * inherit from the marker element.
 *
 * ```html
 * <ng-template vMarker="diamond" vMarkerRefX="-8">
 *   <svg:polygon fill="context-stroke" points="-1,0 -5,-4 -9,0 -5,4" />
 * </ng-template>
 *
 * <svg:polygon *vMarker="'diamond'; refX: -8" fill="context-stroke" points="-1,0 -5,-4 -9,0 -5,4" />
 * ```
 *
 * `vMarkerRefX`, `refX` in the structural form, is the `refX` of the SVG marker: the x of the shape where the path
 * ends, in the coordinates the shape is drawn in. Put it one unit inside the back vertex of the shape, so the line
 * ends under its stroke; the flow ends the path that far before the connection point, so the tip still touches it.
 */
@Directive({
  standalone: true,
  selector: 'ng-template[vMarker]',
})
export class VflowMarkerTemplateDirective {
  public templateRef = inject<TemplateRef<void>>(TemplateRef);

  /** Type of the markers that render this shape. */
  public readonly vMarker = input.required<string>();

  /** The x of the shape where the path ends, as the SVG `refX`: `0` is the tip, the body is towards negative x. */
  public readonly vMarkerRefX = input(0, { transform: numberAttribute });
}

/**
 * Presentation of every node without a `component`. Use the structural form on one root element; use the long form
 * when the template has several roots or starts with control flow:
 *
 * ```html
 * <div *vNode="let ctx" class="node">{{ ctx.data().text }}</div>
 *
 * <ng-template let-ctx vNode>
 *   @if (ctx.data().kind === 'group') { … } @else { … }
 * </ng-template>
 * ```
 *
 * `of` names the nodes the template renders, so that `ctx.data()` has their data type; it is read by the type
 * checker only. Without it `ctx` is a `NodeRef<any>`.
 *
 * ```html
 * <div *vNode="let ctx; of: nodes()">{{ ctx.data().text }}</div>
 * <ng-template let-ctx vNode [vNodeOf]="nodes()">…</ng-template>
 * ```
 *
 * Several templates draw different nodes: `when` takes the node data and picks the template, the first one whose
 * `when` passes in declaration order, else the one without `when`. A type guard narrows `ctx.data()` to its type,
 * and the template follows the data when it changes. A node no template picks renders empty.
 *
 * ```html
 * <div *vNode="let ctx of nodes; when: isGroup">{{ ctx.data().title }}</div>
 * <div *vNode="let ctx of nodes">{{ ctx.data().text }}</div>
 * ```
 *
 * ```ts
 * isGroup = (data: Group | Task): data is Group => data.kind === 'group';
 * ```
 */
@Directive({
  standalone: true,
  selector: 'ng-template[vNode]',
})
export class VflowNodeTemplateDirective<T = any, U extends T = T> {
  public readonly templateRef = inject<TemplateRef<NodeContext<U>>>(TemplateRef);

  /** Type witness: the nodes the template renders. The flow never reads it. */
  public readonly vNodeOf = input<readonly Node<T>[]>();

  /** Picks the nodes this template draws by their data; a type guard narrows the data type of the context. */
  public readonly vNodeWhen = input<((data: T) => data is U) | ((data: T) => boolean)>();

  static ngTemplateContextGuard<T, U extends T>(
    dir: VflowNodeTemplateDirective<T, U>,
    ctx: unknown,
  ): ctx is NodeContext<U> {
    return true;
  }
}
