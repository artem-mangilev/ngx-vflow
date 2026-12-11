import { Injectable, inject } from '@angular/core';
import { FlowEntitiesService } from './flow-entities.service';
import { Observable, merge } from 'rxjs';
import { distinctUntilChanged, map, share, skip, switchMap } from 'rxjs/operators';
import { toObservable } from '@angular/core/rxjs-interop';
import { EdgeChange, EdgeSelectedChange } from '../types/edge-change.type';
import { batchChanges } from '../utils/batch-changes';

@Injectable()
export class EdgeChangesService {
  protected entitiesService = inject(FlowEntitiesService);

  protected edgeSelectChange$: Observable<EdgeSelectedChange[]> = toObservable(this.entitiesService.edges).pipe(
    switchMap((edges) =>
      merge(
        ...edges.map((edge) =>
          edge.selected$.pipe(
            distinctUntilChanged(),
            skip(1),
            map(() => edge),
          ),
        ),
      ),
    ),
    map((changedEdge) => [{ type: 'select', id: changedEdge.edge.id, selected: changedEdge.selected() }]),
  );

  /** Every change of one tick as a single array. */
  public readonly changes$: Observable<EdgeChange[]> = this.deliver(this.edgeSelectChange$);

  private deliver<T>(changes$: Observable<T[]>): Observable<T[]> {
    return changes$.pipe(
      // the delivery in a later task fixes the case when user gets 'deteched' changes
      // and tries to delete these edges inside stream
      // angular may ignore this change because [edges] input changed
      // right after [nodes] input change
      batchChanges(),
      share(),
    );
  }
}
