import { type ComponentProps, type DetailedHTMLProps, type HTMLAttributes, useEffect, useState } from 'react';
import type { Reorder, SortableItem } from 'cursedwolf-ui';

export { applyReorder, type Reorder, type SortableItem } from 'cursedwolf-ui';

export type SortableElementProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  'data-ready'?: 'true' | 'false';
  'data-busy'?: 'true' | 'false';
  'oncw-reorder'?: (event: CustomEvent<Reorder>) => void;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cw-sortable': SortableElementProps;
    }
  }
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'outline' | 'primary' | 'quiet' | 'danger';
  busy?: boolean;
};

export function Button({ variant = 'outline', busy = false, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`cw-button ${className}`.trim()}
      data-variant={variant}
      aria-busy={busy || undefined}
    />
  );
}

type SortableListProps = {
  label: string;
  items: readonly SortableItem[];
  busy?: boolean;
  onReorder: (move: Reorder) => void;
};

/** Shows `items` in order and reports moves. Apply each with `applyReorder`, or ignore it to reject it. */
export function SortableList({ label, items, busy = false, onReorder }: SortableListProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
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
            />
            <span className="cw-sortable-label">{item.label}</span>
            <button
              type="button"
              className="cw-icon-button"
              tabIndex={-1}
              data-cw-move="up"
              aria-label={`Move ${item.label} up`}
              aria-disabled={index === 0}
            />
            <button
              type="button"
              className="cw-icon-button"
              tabIndex={-1}
              data-cw-move="down"
              aria-label={`Move ${item.label} down`}
              aria-disabled={index === items.length - 1}
            />
          </li>
        ))}
      </ul>
      <div className="cw-visually-hidden" role="status" data-cw-status="" />
    </cw-sortable>
  );
}
