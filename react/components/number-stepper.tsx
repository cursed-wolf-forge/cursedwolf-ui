import { useId } from 'react';
import { Icon } from '../primitives/icon.tsx';
import { Field, toNoteId } from './field.tsx';

type NumberStepperProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** Only gets numbers from `min` to `max`. */
  onChange: (value: number) => void;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
};

/** A small whole number, 0 or more, that is nudged up and down. */
export function NumberStepper({ label, value, min = 0, max = 999, onChange, hint, error }: NumberStepperProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <cw-stepper
        id={`${id}-stepper`}
        data-value={value}
        data-min={min}
        data-max={max}
        oncw-step={(event) => onChange(event.detail.value)}
      >
        <button
          type="button"
          className="cw-icon-button"
          tabIndex={-1}
          data-cw-step="down"
          aria-label={`${label}: one less`}
          aria-disabled={value <= min}
        >
          <Icon name="minus" />
        </button>
        <input
          type="text"
          id={id}
          className="cw-input"
          inputMode="numeric"
          autoComplete="off"
          data-cw-digits=""
          defaultValue={value}
          aria-invalid={error != null ? 'true' : undefined}
          aria-describedby={toNoteId(id, hint, error)}
        />
        <button
          type="button"
          className="cw-icon-button"
          tabIndex={-1}
          data-cw-step="up"
          aria-label={`${label}: one more`}
          aria-disabled={value >= max}
        >
          <Icon name="plus" />
        </button>
      </cw-stepper>
    </Field>
  );
}
