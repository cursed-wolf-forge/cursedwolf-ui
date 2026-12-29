import { type ComponentProps, type ReactNode, useId } from 'react';

type FieldProps = {
  /** The id of the control inside. */
  id: string;
  label: string;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
  children: ReactNode;
};

/** The label and note around one control. */
export function Field({ id, label, hint, error, children }: FieldProps) {
  const note = error ?? hint;
  return (
    <div className="cw-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {note !== undefined && (
        <p id={`${id}-note`} className="cw-field-note" data-tone={error != null ? 'error' : undefined}>
          {note}
        </p>
      )}
    </div>
  );
}

/** The id of the note that a Field shows, if it shows one. */
export function toNoteId(id: string, hint?: string, error?: string | null): string | undefined {
  return hint !== undefined || error != null ? `${id}-note` : undefined;
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'id' | 'className' | 'type' | 'value' | 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
};

/**
 * One line of text.
 *
 * For a whole number, add `inputmode="numeric"` and `data-cw-digits`, and nothing but digits can be typed or
 * pasted. For a small number that is nudged up and down, use a NumberStepper.
 */
export function TextField({ label, value, onChange, hint, error, ...attributes }: TextFieldProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        {...attributes}
        type="text"
        id={id}
        className="cw-input"
        value={value}
        aria-invalid={error != null ? 'true' : undefined}
        aria-describedby={toNoteId(id, hint, error)}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

type TextAreaProps = Omit<ComponentProps<'textarea'>, 'id' | 'className' | 'value' | 'onChange'> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
};

/** Several lines of text. Grows with what is typed. */
export function TextArea({ label, value, onChange, hint, error, ...attributes }: TextAreaProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        {...attributes}
        id={id}
        className="cw-input"
        value={value}
        aria-invalid={error != null ? 'true' : undefined}
        aria-describedby={toNoteId(id, hint, error)}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export type Choice<Value extends string = string> = { value: Value; label: string };

type SelectProps<Value extends string> = {
  label: string;
  value: Value;
  choices: readonly Choice<Value>[];
  onChange: (value: Value) => void;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
  disabled?: boolean;
};

/** A choice from up to about seven. For more, use a Picker. */
export function Select<Value extends string>({
  label,
  value,
  choices,
  onChange,
  hint,
  error,
  disabled = false,
}: SelectProps<Value>) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        className="cw-input"
        value={value}
        disabled={disabled}
        aria-invalid={error != null ? 'true' : undefined}
        aria-describedby={toNoteId(id, hint, error)}
        onChange={(event) => onChange(event.target.value as Value)}
      >
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
