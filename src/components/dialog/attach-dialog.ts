import { openDialog } from './open-dialog.ts';

/**
 * Opens the `<dialog>` inside `root` for as long as `root` is in the page. Dispatches `cw-close` when the
 * person closes it, and the app then removes `root`.
 */
export function attachDialog(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const opener = document.activeElement;

  const open = () => {
    const dialog = root.querySelector('dialog');
    if (signal.aborted || dialog === null) return;
    dialog.addEventListener(
      'close',
      (event) => {
        if (event.target === dialog) root.dispatchEvent(new CustomEvent('cw-close'));
      },
      { signal },
    );
    openDialog(dialog);
  };
  // The parser connects an element before it has read what is inside.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open, { signal });
  else queueMicrotask(open);

  return () => {
    listeners.abort();
    const active = document.activeElement;
    const lostFocus = active === null || active === document.body || root.contains(active);
    if (lostFocus && opener instanceof HTMLElement && opener.isConnected) opener.focus();
  };
}
