// What the components import as 'react' on a page without it.
import { useState } from 'preact/hooks';

export { useSyncExternalStore } from 'preact/compat';

let count = 0;

/** Preact's own starts again for every `render`, so two on one page would share ids. */
export function useId(): string {
  const [id] = useState(() => `cw-${(count += 1)}`);
  return id;
}
