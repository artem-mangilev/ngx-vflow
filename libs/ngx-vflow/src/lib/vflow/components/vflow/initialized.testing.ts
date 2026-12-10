import { VflowComponent } from './vflow.component';

/**
 * Resolves once the flow is initialized. `initialized` can emit in the first change detection, before a test that
 * reads the flow through a view query can subscribe to it, so an initialized flow resolves at once.
 */
export function whenInitialized(flow: VflowComponent): Promise<void> {
  if (flow['flowInitialized']()) return Promise.resolve();
  return new Promise((resolve) => flow.initialized.subscribe(() => resolve()));
}
