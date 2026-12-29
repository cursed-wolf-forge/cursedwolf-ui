type TickRowProps = {
  label: string;
  detail?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

/** A row that ticks off wherever it is pressed, such as shopping. Goes in an `<li>` of a `.cw-list`. */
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
