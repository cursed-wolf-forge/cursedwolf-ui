import type { ReactNode } from 'react';
import { Button } from '../primitives/button.tsx';
import { Spinner } from '../primitives/spinner.tsx';
import { Alert } from './alert.tsx';

export type Load = 'loading' | 'failed' | 'empty' | 'ready';

type LoadStateProps = {
  /** Leave it "ready" while refreshing, so what is already there stays on screen. */
  state: Load;
  /** Such as "Loading recipes". */
  loadingLabel: string;
  /** What went wrong, in plain words. */
  error: string;
  onRetry: () => void;
  /** An EmptyState whose action fills it. */
  empty: ReactNode;
  children: ReactNode;
};

/** Anything that loads, whether it is loading, failed, empty or ready. */
export function LoadState({ state, loadingLabel, error, onRetry, empty, children }: LoadStateProps) {
  if (state === 'loading')
    return (
      <div className="cw-loading">
        <Spinner label={loadingLabel} />
      </div>
    );
  if (state === 'failed')
    return (
      <Alert tone="error" action={<Button onClick={() => onRetry()}>Try again</Button>}>
        {error}
      </Alert>
    );
  return state === 'empty' ? empty : children;
}
