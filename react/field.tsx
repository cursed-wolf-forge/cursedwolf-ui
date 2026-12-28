import { type ComponentProps, type ReactNode, useId } from 'react';
import { Icon } from './icon.tsx';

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

type Controlled<Props> = Omit<Props, 'id' | 'className' | 'value' | 'onChange'> &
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

type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'className' | 'checked' | 'onChange'> & {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function Checkbox({ label, onChange, ...props }: CheckboxProps) {
  return (
    <label className="cw-check">
      <input {...props} type="checkbox" onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}

type SegmentedControlProps<Value extends string> = {
  label: string;
  value: Value;
  choices: readonly Choice<Value>[];
  onChange: (value: Value) => void;
};

export function SegmentedControl<Value extends string>({
  label,
  value,
  choices,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <div className="cw-segmented" role="group" aria-label={label}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          aria-pressed={choice.value === value}
          onClick={() => onChange(choice.value)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
