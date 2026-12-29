import { type ReactNode, useId } from 'react';
import { Button } from '../primitives/button.tsx';
import { Alert } from './alert.tsx';
import { Icon } from '../primitives/icon.tsx';

type DialogProps = {
  title: string;
  children: ReactNode;
  /** The buttons. A `type="submit"` button runs `onSubmit`, as does Enter in a field. */
  footer?: ReactNode;
  size?: 'wide';
  /** Keeps the dialog open while work is under way. */
  busy?: boolean;
  onSubmit?: () => void;
  onClose: () => void;
};

/** Render it to open it, and stop rendering it in `onClose`. Its contents are already a form. */
export function Dialog({ title, children, footer, size, busy = false, onSubmit, onClose }: DialogProps) {
  const titleId = useId();
  return (
    <cw-dialog oncw-close={onClose}>
      <dialog className="cw-dialog" data-size={size} aria-labelledby={titleId} aria-busy={busy}>
        <form
          className="cw-dialog-frame"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onSubmit?.();
          }}
        >
          <header className="cw-dialog-header">
            <h2 id={titleId}>{title}</h2>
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
  children,
  confirmLabel,
  cancelLabel,
  busy,
  error = null,
  onConfirm,
  ...dialog
}: ConfirmDialogProps) {
  return (
    <Dialog
      {...dialog}
      busy={busy}
      onSubmit={onConfirm}
      footer={
        <>
          <Button data-cw-close="" data-cw-autofocus="">
            {cancelLabel}
          </Button>
          <Button type="submit" variant="danger" busy={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{children}</p>
      {error !== null && <Alert tone="error">{error}</Alert>}
    </Dialog>
  );
}
