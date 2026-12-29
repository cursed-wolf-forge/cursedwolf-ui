import { ignoreBusyPresses } from './behaviours/ignore-busy-presses.ts';
import { attachDialog } from './components/dialog/attach-dialog.ts';
import { attachMenu } from './components/menu/attach-menu.ts';
import { attachPicker } from './components/picker/attach-picker.ts';
import { attachSortable } from './components/sortable-list/attach-sortable.ts';
import { acceptDigitsOnly } from './behaviours/accept-digits-only.ts';
import { attachStepper } from './components/number-stepper/attach-stepper.ts';
import { defineElement } from './behaviours/define-element.ts';

export type { Step } from './components/number-stepper/attach-stepper.ts';
export { openDialog } from './components/dialog/open-dialog.ts';
export type { Create, Pick } from './components/picker/attach-picker.ts';
export { applyReorder, type Reorder } from './components/sortable-list/reorder.ts';
export { renderSortable, type SortableItem } from './components/sortable-list/render-sortable.ts';
export { showToast, type Toast } from './components/toast/show-toast.ts';

if (typeof document !== 'undefined') {
  ignoreBusyPresses();
  acceptDigitsOnly();
  defineElement('cw-dialog', attachDialog);
  defineElement('cw-menu', attachMenu);
  defineElement('cw-picker', attachPicker);
  defineElement('cw-stepper', attachStepper);
  defineElement('cw-sortable', attachSortable);
}
