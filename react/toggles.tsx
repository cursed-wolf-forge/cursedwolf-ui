type SwitchProps = {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

/** For a setting that applies at once. Inside a form that is saved later, use a Checkbox. */
export function Switch({ label, checked, disabled, onChange }: SwitchProps) {
  return (
    <label className="cw-switch">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

type TickRowProps = {
  label: string;
  detail?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** A row that ticks off wherever it is pressed. Goes in an `<li>` of a `.cw-list`. */
export function TickRow({ label, detail, checked, onChange }: TickRowProps) {
  return (
    <label className="cw-row cw-tick-row">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="cw-row-text">
        {label}
        {detail !== undefined && <small>{detail}</small>}
      </span>
    </label>
  );
}
