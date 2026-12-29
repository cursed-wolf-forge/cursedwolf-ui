import type { ReactNode } from 'react';
import { Icon } from '../primitives/icon.tsx';

type AlertProps = {
  tone?: 'info' | 'success' | 'warning' | 'error';
  children: ReactNode;
  /** A button that fixes the problem. */
  action?: ReactNode;
};

export function Alert({ tone = 'info', children, action }: AlertProps) {
  return (
    <div className="cw-alert" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone} />
      <div className="cw-alert-text">{children}</div>
      {action}
    </div>
  );
}
