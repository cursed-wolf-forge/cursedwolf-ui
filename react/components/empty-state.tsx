import type { ReactNode } from 'react';

type EmptyStateProps = { title: string; children?: ReactNode; action?: ReactNode };

/** Nothing here yet, with the action that fills it. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="cw-empty">
      <p className="cw-empty-title">{title}</p>
      {children !== undefined && <p>{children}</p>}
      {action}
    </div>
  );
}
