import type { IconName } from '../icon-name.ts';

/** A picture beside words, or in an IconButton. `icons.json` has the names. */
export function Icon({ name }: { name: IconName }) {
  return <span className="cw-icon" data-icon={name} aria-hidden="true" />;
}
