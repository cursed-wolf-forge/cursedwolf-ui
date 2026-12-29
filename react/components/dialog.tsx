import { type ReactNode, useId } from 'react';
import { Button } from '../primitives/button.tsx';
import { Icon } from '../primitives/icon.tsx';
import { Alert } from './alert.tsx';

export type DialogSize = 'normal' | 'wide';

type DialogProps = {
  title: string;
  children: ReactNode;
  /** The buttons. A `submit` button runs `onSubmit`, as does Enter in a field. */
  footer?: ReactNode;
  size?: DialogSize;
  /** Keeps the dialog open while work is under way. */
  busy?: boolean;
  onSubmit?: () => void;
  onClose: () => void;
};

/**
 * A short task over the page. Render it to open it, and stop rendering it in `onClose`.
 *
 * Its contents are already a form. Once something is typed, a press outside no longer closes it. Put
 * `data-cw-autofocus` on the control to start on, and `data-cw-close` on a button that closes it. Place it
 * outside any `<p>`: the HTML parser moves it out of one, which breaks server rendering.
 */
export function Dialog({
  title,
  children,
  footer,
  size = 'normal',
  busy = false,
  onSubmit,
  onClose,
}: DialogProps) {
  const id = useId();
  return (
    <cw-dialog id={id} oncw-close={() => onClose()}>
      <dialog className="cw-dialog" data-size={size} aria-labelledby={`${id}-title`} aria-busy={busy}>
        <form
          className="cw-dialog-frame"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onSubmit?.();
          }}
        >
          <header className="cw-dialog-header">
            <h2 id={`${id}-title`}>{title}</h2>
            <button type="button" className="cw-icon-button" aria-label="Close" data-cw-close="">
              <Icon name="close" />
            </button>
          </header>
          <div className="cw-dialog-body">{children}</div>
          {footer !== undefined && <footer className="cw-dialog-footer">{footer}</footer>}
        </form>
      </dialog>
    </cw-dialog>
  );
}

type ConfirmDialogProps = {
  /** Names the item: "Delete Pasta bake?" */
  title: string;
  /** What will happen. */
  children: ReactNode;
  /** The result, such as "Delete recipe". */
  confirmLabel: string;
  /** The other result, such as "Keep recipe". */
  cancelLabel: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

/** Only for what cannot be undone. Otherwise do it, and offer Undo in a toast. */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  busy = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      title={title}
      busy={busy}
      onSubmit={() => onConfirm()}
      onClose={() => onClose()}
      footer={
        <>
          <Button data-cw-close="" data-cw-autofocus="">
            {cancelLabel}
          </Button>
          <Button submit variant="danger" busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{children}</p>
      {error != null && <Alert tone="error">{error}</Alert>}
    </Dialog>
  );
}
