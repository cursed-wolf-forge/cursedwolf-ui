import type { Reorder, SortableItem } from 'cursedwolf-ui';
import { useId } from 'react';
import { Icon } from '../primitives/icon.tsx';
import { useReady } from '../use-ready.ts';

type SortableListProps = {
  label: string;
  items: readonly SortableItem[];
  busy?: boolean;
  onReorder: (move: Reorder) => void;
};

/**
 * A list that people put in order. It shows `items` as they are and reports moves, so apply each with
 * `applyReorder`, or ignore it to reject it.
 *
 * Dragging to the edge of the screen scrolls the page. It does not yet scroll a smaller box around the list.
 */
export function SortableList({ label, items, busy = false, onReorder }: SortableListProps) {
  const id = useId();
  const ready = useReady();
  return (
    <cw-sortable
      id={id}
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
