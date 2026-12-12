import { ChangeDetectionStrategy, Component, Injector, TemplateRef, computed, inject, input } from '@angular/core';
import { ConnectionService } from '../../services/connection.service';
import { SpacePointContextDirective } from '../../directives/space-point-context.directive';
import { ConnectionModel } from '../../models/connection.model';
import { markerUrl } from '../../utils/marker-ref';
import { Position } from '../../types/position.type';
import { resolveCurve } from '../../math/edge-path/resolve-curve';
import { FlowRegistriesService } from '../../services/flow-registries.service';
import { NgTemplateOutlet } from '@angular/common';
import { ConnectionContext } from '../../interfaces/template-context.interface';
import { Point } from '../../interfaces/point.interface';
import { CurveFactoryParams } from '../../interfaces/curve-factory.interface';
import { FlowEntitiesService } from '../../services/flow-entities.service';
import { insetPoint, markerInset } from '../../utils/marker-inset';
import { NodeModel } from '../../models/node.model';
import { CONNECTION_REF } from '../../utils/inject-connection';

@Component({
  selector: 'g[connection]',
  template: `
    @if (template(); as template) {
      <ng-container *ngTemplateOutlet="template; context: context; injector: injector" />
    } @else if (path(); as path) {
      <svg:path
        aria-hidden="true"
        fill="none"
        stroke-width="2"
        [attr.d]="path"
        [attr.marker-start]="markerStartUrl() || null"
        [attr.marker-end]="markerEndUrl() || null"
        [attr.stroke]="defaultColor" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // What a presentation inside the `vConnection` template injects: the object the template gets as its context.
  providers: [{ provide: CONNECTION_REF, useFactory: () => inject(ConnectionComponent).context.$implicit }],
  imports: [NgTemplateOutlet],
})
export class ConnectionComponent {
  protected readonly injector = inject(Injector);
  private readonly connection = inject(ConnectionService);
  private readonly spacePointContext = inject(SpacePointContextDirective);
  private readonly flowEntitiesService = inject(FlowEntitiesService);

  public readonly model = input.required<ConnectionModel>();

  public readonly template = input<TemplateRef<ConnectionContext>>();

  private readonly registries = inject(FlowRegistriesService);

  protected path = computed(() => {
    const gesture = this.connection.gesture();
    if (!gesture) return null;

    const sourceHandle = gesture.sourceHandle;
    // Follows the pointer and the viewport, which auto-pan moves under a still pointer.
    const pointer = this.spacePointContext.clientToFlowPosition(this.connection.pointer());
    // The candidate is the end only while valid; otherwise the preview follows the pointer.
    const candidate = gesture.candidate?.valid ? gesture.candidate : null;

    const source = sourceHandle.endpoint(candidate ? candidate.handle.pointAbsolute() : pointer);
    const target = candidate
      ? candidate.handle.endpoint(sourceHandle.pointAbsolute())
      : { point: pointer, position: getOppositePostion(source.position) };

    return resolveCurve(
      this.registries.curve(this.model().curve),
      this.getPathFactoryParams(
        source.point,
        target.point,
        source.position,
        target.position,
        gesture.source,
        candidate?.node,
      ),
    ).path;
  });

  protected markerStartUrl = computed(() =>
    markerUrl(this.model().settings.markers?.start, this.flowEntitiesService.idPrefix),
  );
  protected markerEndUrl = computed(() =>
    markerUrl(this.model().settings.markers?.end, this.flowEntitiesService.idPrefix),
  );

  protected readonly defaultColor = 'var(--v-connection)';

  // TODO: move context to model
  readonly context: ConnectionContext = {
    $implicit: { path: this.path, markerStart: this.markerStartUrl, markerEnd: this.markerEndUrl },
  };

  private getPathFactoryParams(
    sourcePoint: Point,
    targetPoint: Point,
    sourcePosition: Position,
    targetPosition: Position,
    sourceNode: NodeModel,
    targetNode?: NodeModel,
  ): CurveFactoryParams {
    const entities = this.flowEntitiesService;
    const markers = this.model().settings.markers;
    const inset = {
      start: markerInset(markers?.start, entities.markerShapes()),
      end: markerInset(markers?.end, entities.markerShapes()),
    };

    return {
      mode: 'connection',
      sourcePoint,
      // The arrow tip reaches the pointer or the candidate handle; the path ends under the arrowhead.
      targetPoint: insetPoint(targetPoint, targetPosition, inset.end),
      markerInset: inset,
      sourceNode: sourceNode.geometry(),
      targetNode: targetNode?.geometry(),
      sourcePosition,
      targetPosition,
      // Read inside the factory, so only a factory that reads them follows the whole graph.
      get allEdges() {
        return entities.rawEdges();
      },
      get allNodes() {
        return entities.rawNodes();
      },
      get nodeGeometries() {
        return entities.nodeGeometries();
      },
    };
  }
}

function getOppositePostion(position: Position): Position {
  switch (position) {
    case 'top':
      return 'bottom';
    case 'bottom':
      return 'top';
    case 'left':
      return 'right';
    case 'right':
      return 'left';
  }
}
