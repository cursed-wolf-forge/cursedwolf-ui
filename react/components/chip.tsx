import { IconButton } from '../primitives/button.tsx';
import { Icon } from '../primitives/icon.tsx';

type ChipProps = { label: string; onRemove: () => void };

/** Something added to a list, such as a tag, with a button that takes it off. */
export function Chip({ label, onRemove }: ChipProps) {
  return (
    <span className="cw-chip">
      {label}
      <IconButton label={`Remove ${label}`} onClick={() => onRemove()}>
        <Icon name="close" />
      </IconButton>
    </span>
  );
}

type ToggleChipProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

/** One of several choices that can each be on or off. */
export function ToggleChip({ label, checked, onChange }: ToggleChipProps) {
  return (
    <button type="button" className="cw-chip" aria-pressed={checked} onClick={() => onChange(!checked)}>
      <Icon name="check" />
      {label}
    </button>
  );
}
