import type { ReactNode } from 'react';
import { Icon } from './icon.tsx';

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

export function Spinner({ label }: { label: string }) {
  return (
    <span className="cw-spinner" role="status">
      {label}
    </span>
  );
}

type EmptyStateProps = { title: string; children?: ReactNode; action?: ReactNode };

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="cw-empty">
      <p className="cw-empty-title">{title}</p>
      {children !== undefined && <p>{children}</p>}
      {action}
    </div>
  );
}
