import { useState } from 'react';
import { Field, type FieldProps } from './field.tsx';
import { Icon } from '../primitives/icon.tsx';

type NumberStepperProps = FieldProps & {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

/** A whole number. `onChange` only gets numbers from `min` to `max`. */
export function NumberStepper({ value, min = 0, max = 999, onChange, ...field }: NumberStepperProps) {
  // What is being typed may not be a usable number yet, such as an empty field.
  const [draft, setDraft] = useState<string | null>(null);
  const change = (text: string) => {
    const next = Number(text);
    const isUsable = text !== '' && next >= min && next <= max;
    setDraft(isUsable ? null : text);
    if (isUsable) onChange(next);
  };
  return (
    <Field {...field}>
      {(control) => (
        <cw-stepper data-min={min} data-max={max}>
          <button
            type="button"
            className="cw-icon-button"
            tabIndex={-1}
            data-cw-step="down"
            aria-label={`${field.label}: one less`}
            aria-disabled={value <= min}
          >
            <Icon name="minus" />
          </button>
          <input
            {...control}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            data-cw-digits=""
            value={draft ?? String(value)}
            onChange={(event) => change(event.target.value)}
            onBlur={() => setDraft(null)}
          />
          <button
            type="button"
            className="cw-icon-button"
            tabIndex={-1}
            data-cw-step="up"
            aria-label={`${field.label}: one more`}
            aria-disabled={value >= max}
          >
            <Icon name="plus" />
          </button>
        </cw-stepper>
      )}
    </Field>
  );
}
