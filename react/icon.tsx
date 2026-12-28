export type IconName =
  | 'check'
  | 'chevron'
  | 'close'
  | 'error'
  | 'grip'
  | 'info'
  | 'more'
  | 'search'
  | 'success'
  | 'warning';

export function Icon({ name }: { name: IconName }) {
  return <span className="cw-icon" data-icon={name} aria-hidden="true" />;
}
