import type { IconName } from '../icon-name.ts';

export function Icon({ name }: { name: IconName }) {
  return <span className="cw-icon" data-icon={name} aria-hidden="true" />;
}
