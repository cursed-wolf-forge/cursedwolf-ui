import { type ComponentProps, type ReactNode, useId } from 'react';

export type FieldProps = {
  label: string;
  hint?: string;
  /** What to do to fix the value. Replaces the hint. */
  error?: string | null;
};

type ControlProps = {
  id: string;
  className: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
};

export function Field({
  label,
  hint,
  error = null,
  children,
}: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="cw-field">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        className: 'cw-input',
        'aria-invalid': error === null ? undefined : true,
        'aria-describedby': note === undefined ? undefined : `${id}-note`,
      })}
      {note !== undefined && (
        <p id={`${id}-note`} className="cw-field-note" data-tone={error === null ? undefined : 'error'}>
          {note}
        </p>
      )}
    </div>
  );
}

export type Controlled<Props> = Omit<Props, 'id' | 'className' | 'value' | 'onChange'> &
  FieldProps & { value: string; onChange: (value: string) => void };

export function TextField({ label, hint, error, onChange, ...props }: Controlled<ComponentProps<'input'>>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <input type="text" {...props} {...control} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

/** Grows with what is typed. */
export function TextArea({ label, hint, error, onChange, ...props }: Controlled<ComponentProps<'textarea'>>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <textarea {...props} {...control} onChange={(event) => onChange(event.target.value)} />
      )}
    </Field>
  );
}

export type Choice<Value extends string = string> = { value: Value; label: string };

type SelectProps<Value extends string> = Omit<
  ComponentProps<'select'>,
  'id' | 'className' | 'value' | 'onChange' | 'children'
> &
  FieldProps & { value: Value; choices: readonly Choice<Value>[]; onChange: (value: Value) => void };

export function Select<Value extends string>({
  label,
  hint,
  error,
  choices,
  onChange,
  ...props
}: SelectProps<Value>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <select {...props} {...control} onChange={(event) => onChange(event.target.value as Value)}>
          {choices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
