import { type ReactNode, useId } from 'react';
import { Field, type FieldProps } from './field.tsx';
import { Icon } from '../primitives/icon.tsx';

export type PickerOption = { value: string; label: string; detail?: string };

type PickerProps = FieldProps & {
  options: readonly PickerOption[];
  value: string | null;
  placeholder?: string;
  /** Lets the field be emptied. `onChange` then gets null. */
  optional?: boolean;
  onChange: (value: string | null) => void;
  /** Offers to add a name that is not in the list. Add it to `options` and set `value` to it. */
  onCreate?: (name: string) => void;
};

/** A long list to choose from by typing. For up to about seven choices, use a Select. */
export function Picker({
  options,
  value,
  placeholder,
  optional = false,
  onChange,
  onCreate,
  ...field
}: PickerProps) {
  const id = useId();
  const toOption = (option: PickerOption): ReactNode => (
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
  );
  return (
    <Field {...field}>
      {(control) => (
        <cw-picker
          data-optional={optional ? 'true' : 'false'}
          oncw-pick={(event) => onChange(event.detail.value)}
          oncw-create={(event) => onCreate?.(event.detail.name)}
        >
          <input
            {...control}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded="false"
            aria-controls={`${id}-list`}
            placeholder={placeholder}
            defaultValue={options.find((option) => option.value === value)?.label}
          />
          <Icon name="chevron" />
          <div popover="manual" className="cw-menu cw-picker-list">
            <div role="listbox" id={`${id}-list`} aria-label={field.label}>
              {options.map(toOption)}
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
      )}
    </Field>
  );
}
