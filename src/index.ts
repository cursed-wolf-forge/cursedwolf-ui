import { ignoreBusyPresses } from './components/button/ignore-busy-presses.ts';
import { defineSortable } from './components/sortable/define-sortable.ts';

export { attachSortable } from './components/sortable/attach-sortable.ts';
export { applyReorder, type Reorder } from './components/sortable/reorder.ts';
export { renderSortable, type SortableItem } from './components/sortable/render-sortable.ts';

if (typeof document !== 'undefined') {
  ignoreBusyPresses();
  defineSortable();
}
