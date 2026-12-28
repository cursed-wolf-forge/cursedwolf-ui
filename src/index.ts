import { ignoreBusyPresses } from './components/button/ignore-busy-presses.ts';
import { attachDialog } from './components/dialog/attach-dialog.ts';
import { attachMenu } from './components/menu/attach-menu.ts';
import { attachPicker } from './components/picker/attach-picker.ts';
import { attachSortable } from './components/sortable/attach-sortable.ts';
import { acceptDigitsOnly } from './components/field/accept-digits-only.ts';
import { attachStepper } from './components/stepper/attach-stepper.ts';
import { defineElement } from './define-element.ts';

export { openDialog } from './components/dialog/open-dialog.ts';
export type { Create, Pick } from './components/picker/attach-picker.ts';
export { applyReorder, type Reorder } from './components/sortable/reorder.ts';
export { renderSortable, type SortableItem } from './components/sortable/render-sortable.ts';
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
