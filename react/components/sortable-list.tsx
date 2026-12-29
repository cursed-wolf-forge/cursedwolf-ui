import type { Reorder, SortableItem } from 'cursedwolf-ui';
import { useSyncExternalStore } from 'react';
import { Icon } from '../primitives/icon.tsx';

type SortableListProps = {
  label: string;
  items: readonly SortableItem[];
  busy?: boolean;
  onReorder: (move: Reorder) => void;
};

/** Shows `items` in order and reports moves. Apply each with `applyReorder`, or ignore it to reject it. */
export function SortableList({ label, items, busy = false, onReorder }: SortableListProps) {
  // False in the server's HTML, and true once React is listening.
  const ready = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  return (
    <cw-sortable
      data-ready={ready ? 'true' : 'false'}
      data-busy={busy ? 'true' : 'false'}
      oncw-reorder={(event) => onReorder(event.detail)}
    >
      <ul className="cw-sortable-list" aria-label={label}>
        {items.map((item, index) => (
          <li key={item.id} className="cw-sortable-item" data-item-id={item.id} data-item-label={item.label}>
            <button
              type="button"
              className="cw-icon-button cw-sortable-handle"
              data-cw-handle=""
              aria-label={`Reorder ${item.label}`}
              aria-keyshortcuts="ArrowUp ArrowDown Home End"
            >
              <Icon name="grip" />
            </button>
            <span className="cw-sortable-label">{item.label}</span>
            <button
              type="button"
              className="cw-icon-button"
              tabIndex={-1}
              data-cw-move="up"
              aria-label={`Move ${item.label} up`}
              aria-disabled={index === 0}
            >
              <Icon name="chevron" />
            </button>
            <button
              type="button"
              className="cw-icon-button"
              tabIndex={-1}
              data-cw-move="down"
              aria-label={`Move ${item.label} down`}
              aria-disabled={index === items.length - 1}
            >
              <Icon name="chevron" />
            </button>
          </li>
        ))}
      </ul>
      <div className="cw-visually-hidden" role="status" data-cw-status="" />
    </cw-sortable>
  );
}

function subscribeToNothing(): () => void {
  return () => {};
}
