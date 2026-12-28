/**
 * Opens a native `<dialog>` as a modal. Escape, `[data-cw-close]` and a press outside close it, except
 * while it is `aria-busy`. Once something has been typed, a press outside is ignored, so a slip does not
 * throw the typing away. Listen for the dialog's own `close` event.
 */
export function openDialog(dialog: HTMLDialogElement): void {
  if (dialog.open) return;
  const listeners = new AbortController();
  const { signal } = listeners;
  let typed = false;
  let pressedOutside = false;
  const isBusy = () => dialog.getAttribute('aria-busy') === 'true';

  dialog.addEventListener('input', () => (typed = true), { signal });
  dialog.addEventListener('pointerdown', (event) => (pressedOutside = event.target === dialog), { signal });
  dialog.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element) || isBusy()) return;
      const closer = event.target.closest('[data-cw-close]');
      const isOutside = event.target === dialog && pressedOutside && !typed;
      if (isOutside || (closer !== null && closer.closest('dialog') === dialog)) dialog.close();
    },
    { signal },
  );
  // Browsers let a second Escape past a cancelled `cancel`, so the key is stopped as well.
  dialog.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && isBusy()) event.preventDefault();
    },
    { signal },
  );
  dialog.addEventListener(
    'cancel',
    (event) => {
      if (event.target === dialog && isBusy()) event.preventDefault();
    },
    { signal },
  );
  dialog.addEventListener(
    'close',
    (event) => {
      if (event.target === dialog) listeners.abort();
    },
    { signal },
  );

  dialog.showModal();
  dialog.querySelector<HTMLElement>('[data-cw-autofocus]')?.focus();
}
