type SwitchProps = {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

/** For a setting that applies at once. Inside a form that is saved later, use a Checkbox. */
export function Switch({ label, checked, disabled = false, onChange }: SwitchProps) {
  return (
    <label className="cw-switch">
      {label}
      <input
        type="checkbox"
        // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- a checkbox already says if it is checked
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
