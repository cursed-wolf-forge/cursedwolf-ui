import type { ComponentProps } from 'react';
import { Icon } from '../primitives/icon.tsx';
import type { Controlled } from './field.tsx';

type SearchFieldProps = Omit<Controlled<ComponentProps<'input'>>, 'hint' | 'error' | 'type'>;

/** Its label is read out but not shown. */
export function SearchField({ label, onChange, ...props }: SearchFieldProps) {
  return (
    <div className="cw-search">
      <Icon name="search" />
      <input
        {...props}
        type="search"
        className="cw-input"
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
