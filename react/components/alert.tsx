import type { ReactNode } from 'react';
import { Icon } from '../primitives/icon.tsx';

export type Tone = 'info' | 'success' | 'warning' | 'error';

type AlertProps = {
  tone?: Tone;
  children: ReactNode;
  /** A button that fixes the problem. */
  action?: ReactNode;
};

/** A message that stays, next to its cause. Use it inside a dialog too, where a toast cannot be reached. */
export function Alert({ tone = 'info', children, action }: AlertProps) {
  return (
    <div className="cw-alert" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone} />
      <div className="cw-alert-text">{children}</div>
      {action}
    </div>
  );
}
