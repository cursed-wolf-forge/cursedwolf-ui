import type { ComponentProps } from 'react';
import { Icon } from '../primitives/icon.tsx';

type SearchFieldProps = Omit<ComponentProps<'input'>, 'aria-label' | 'className' | 'type' | 'value' | 'onChange'> & {
  /** Read out, and not shown. */
  label: string;
  value: string;
  onChange: (value: string) => void;
};

/** Filters what is on screen. */
export function SearchField({ label, value, onChange, ...attributes }: SearchFieldProps) {
  return (
    <div className="cw-search">
      <Icon name="search" />
      <input
        {...attributes}
        type="search"
        className="cw-input"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
