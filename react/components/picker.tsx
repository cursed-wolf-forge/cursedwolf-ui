import { useId } from 'react';
import { Icon } from '../primitives/icon.tsx';
import { Field, toNoteId } from './field.tsx';

export type PickerOption = { value: string; label: string; detail?: string };

type PickerProps = {
  label: string;
  options: readonly PickerOption[];
  value: string | null;
  /** Gets null when an `optional` picker is emptied. */
  onChange: (value: string | null) => void;
  /** Offers to add a name that is not in the list. Add it to `options` and set `value` to it. */
  onCreate?: (name: string) => void;
  /** Lets the field be emptied. */
  optional?: boolean;
  /** Set to false for a short list. Nothing can be typed, so a phone's keyboard stays closed. */
  searchable?: boolean;
  placeholder?: string;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
};

/**
 * The one way to choose from a list, by pressing or by typing part of a name.
 *
 * Enter picks the first name that starts with what was typed, then any that contains it. Accents do not matter.
 */
export function Picker({
  label,
  options,
  value,
  onChange,
  onCreate,
  optional = false,
  searchable = true,
  placeholder,
  hint,
  error,
}: PickerProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <cw-picker
        id={`${id}-picker`}
        data-optional={optional ? 'true' : 'false'}
        data-searchable={searchable ? 'true' : 'false'}
        oncw-pick={(event) => onChange(event.detail.value)}
        oncw-create={(event) => onCreate?.(event.detail.name)}
      >
        <input
          type="text"
          id={id}
          className="cw-input"
          role="combobox"
          autoComplete="off"
          inputMode={searchable ? 'text' : 'none'}
          aria-autocomplete={searchable ? 'list' : 'none'}
          aria-expanded="false"
          aria-controls={`${id}-list`}
          aria-invalid={error != null ? 'true' : undefined}
          aria-describedby={toNoteId(id, hint, error)}
          placeholder={placeholder}
          defaultValue={options.find((option) => option.value === value)?.label}
        />
        <Icon name="chevron" />
        <div popover="manual" className="cw-menu cw-picker-list">
          <div role="listbox" id={`${id}-list`} aria-label={label}>
            {options.map((option) => (
              <div
                key={option.value}
                id={`${id}-${option.value}`}
                role="option"
                className="cw-menu-item"
                data-value={option.value}
                data-label={option.label}
                aria-selected={option.value === value}
              >
                {option.label}
                {option.detail !== undefined && <small>{option.detail}</small>}
              </div>
            ))}
            {onCreate !== undefined && (
              <div id={`${id}-create`} role="option" className="cw-menu-item" aria-selected="false" data-cw-create="">
                <Icon name="plus" />
                <span>
                  Add <span data-cw-query="" />
                </span>
              </div>
            )}
          </div>
          <div role="status" data-cw-status="" />
        </div>
      </cw-picker>
    </Field>
  );
}
