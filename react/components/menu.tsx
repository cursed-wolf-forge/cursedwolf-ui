import { type ReactNode, useId } from 'react';
import { Icon } from '../primitives/icon.tsx';

type MenuProps = {
  label: string;
  /** Shows the label on the button in place of the three dots. */
  showLabel?: boolean;
  children: ReactNode;
};

/**
 * Actions that are used less often.
 *
 * Built from spans, because the HTML parser throws a div out of the paragraph a menu may sit in.
 */
export function Menu({ label, showLabel = false, children }: MenuProps) {
  const id = useId();
  return (
    <cw-menu>
      <button
        type="button"
        className={showLabel ? 'cw-button' : 'cw-icon-button'}
        popoverTarget={id}
        aria-haspopup="menu"
        aria-label={showLabel ? undefined : label}
      >
        {showLabel && label}
        <Icon name={showLabel ? 'chevron' : 'more'} />
      </button>
      <span id={id} popover="auto" role="menu" className="cw-menu" aria-label={label}>
        {children}
      </span>
    </cw-menu>
  );
}

export type MenuItemVariant = 'normal' | 'danger';

type MenuItemProps = {
  children: ReactNode;
  variant?: MenuItemVariant;
  disabled?: boolean;
  /** Set on every item of a menu that picks one of several. */
  checked?: boolean;
  onSelect: () => void;
};

/** One action in a Menu. */
export function MenuItem({ children, variant = 'normal', disabled = false, checked, onSelect }: MenuItemProps) {
  return (
    <button
      type="button"
      role={checked === undefined ? 'menuitem' : 'menuitemradio'}
      className="cw-menu-item"
      tabIndex={-1}
      data-variant={variant}
      disabled={disabled}
      aria-checked={checked}
      onClick={() => onSelect()}
    >
      {checked !== undefined && <Icon name="check" />}
      {children}
    </button>
  );
}

/** A line between two groups of actions in a Menu. */
export function MenuSeparator() {
  return <span role="separator" />;
}
