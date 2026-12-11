import { Injectable, computed, inject, untracked } from '@angular/core';
import { FlowEntitiesService } from './flow-entities.service';
import { NodeModel } from '../models/node.model';
import { isGroupNode } from '../utils/is-group-node';

@Injectable()
export class NodeRenderingService {
  private flowEntitiesService = inject(FlowEntitiesService);
  private maxOrder = 0;

  /**
   * Nodes with a known rectangle, bottom first: a culled node keeps its last geometry, and a node that has never
   * rendered has none, as `VflowComponent.getNodeRect` reports.
   */
  public readonly measuredNodes = computed(() =>
    byRenderOrder(this.flowEntitiesService.nodes().filter((node) => node.hasMeasurement())),
  );

  public readonly groups = computed(() => byRenderOrder(this.flowEntitiesService.nodes().filter(isGroupNode)));

  /**
   * Nodes whose rect intersects the viewport, as `ViewportCullingDirective` reports them. Read on demand only: a
   * consumer of this list depends on every node, so nothing on the per-frame path should read it.
   */
  public viewportNodes = computed(() => this.flowEntitiesService.nodes().filter((node) => node.inViewport()));

  public pullNode(node: NodeModel): void {
    this.pull(node, (parent) => parent.children());
  }

  /**
   * Orders the nodes of a new list. A node new to the flow goes on top, in list order. A node the flow already has
   * keeps its place, so a new list of the same graph changes nothing and an elevated node stays elevated, unless it
   * is now below its parent, as after a reparent: then it goes on top with its children. The maps are read once:
   * every `renderOrder` write invalidates the reactive epoch, so reading a computed with a producer per node after
   * each write would poll all of them again.
   */
  public pullNodes(nodes: readonly NodeModel[]): void {
    const byId = untracked(() => this.flowEntitiesService.nodeByIdMap());
    const byParent = untracked(() => this.flowEntitiesService.nodesByParentIdMap());
    const children = (parent: NodeModel) => byParent.get(parent.rawNode.id) ?? [];
    for (const node of nodes) {
      const parent = byId.get(untracked(() => node.rawNode.parentId?.()) ?? '');
      if (node.renderOrder() === 0 || (parent && parent.renderOrder() > node.renderOrder())) {
        this.pull(node, children);
      }
    }
  }

  private pull(node: NodeModel, children: (parent: NodeModel) => readonly NodeModel[]): void {
    this.maxOrder++;
    // pull node
    node.renderOrder.set(this.maxOrder);

    // pull children
    children(node).forEach((n) => this.pull(n, children));
  }
}

/**
 * Reads each order once before sorting. A comparator that reads signals reads each one many times out of order,
 * and in a live consumer every such read walks all of its producers.
 */
function byRenderOrder(nodes: NodeModel[]): NodeModel[] {
  return nodes
    .map((node) => ({ node, order: node.renderOrder() }))
    .sort((a, b) => a.order - b.order)
    .map(({ node }) => node);
}
