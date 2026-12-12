export { VuiNode, VuiNodeHeader, VuiNodeFooter } from './lib/node.directive';
export { VuiRow } from './lib/row.directive';
export { VuiGroup, VuiGroupHeader } from './lib/group.directive';
export { VuiTitle, VuiMeta } from './lib/text.directive';
export { VuiHandle } from './lib/handle.directive';
export { VuiEdge, VuiConnection, VuiEdgeLabel } from './lib/edge.directive';
export { VuiToolbar } from './lib/overlay.directive';
export { VuiControls, type VuiControlsLabels } from './lib/controls.component';

import { VuiNode, VuiNodeHeader, VuiNodeFooter } from './lib/node.directive';
import { VuiRow } from './lib/row.directive';
import { VuiGroup, VuiGroupHeader } from './lib/group.directive';
import { VuiTitle, VuiMeta } from './lib/text.directive';
import { VuiHandle } from './lib/handle.directive';
import { VuiEdge, VuiConnection, VuiEdgeLabel } from './lib/edge.directive';
import { VuiToolbar } from './lib/overlay.directive';
import { VuiControls } from './lib/controls.component';

/** Convenience imports; every directive is also independently importable. */
export const Vui = [
  VuiNode,
  VuiNodeHeader,
  VuiNodeFooter,
  VuiRow,
  VuiGroup,
  VuiGroupHeader,
  VuiTitle,
  VuiMeta,
  VuiHandle,
  VuiEdge,
  VuiConnection,
  VuiEdgeLabel,
  VuiToolbar,
  VuiControls,
] as const;
