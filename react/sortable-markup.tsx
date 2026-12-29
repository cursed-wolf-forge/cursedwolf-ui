import { SortableList } from './components/sortable-list.tsx';

/** One row, for renderSortable to copy with each item's own label. */
export const markup = (
  <SortableList label="" items={[{ id: '', label: '{label}' }]} onReorder={() => {}} />
);
