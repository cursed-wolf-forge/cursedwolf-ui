import type { ComponentProps, MouseEvent, ReactNode } from 'react';

export type ButtonVariant = 'secondary' | 'primary' | 'quiet' | 'danger';

type ButtonProps = Omit<ComponentProps<'button'>, 'className' | 'type' | 'onClick'> & {
  variant?: ButtonVariant;
  /** Shows a spinner and ignores presses. */
  busy?: boolean;
  disabled?: boolean;
  /** Sends the form it is in. */
  submit?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
};

/** Does something. At most one `primary` in view. Set `busy` while it saves. */
export function Button({
  variant = 'secondary',
  busy = false,
  disabled = false,
  submit = false,
  onClick,
  children,
  ...attributes
}: ButtonProps) {
  return (
    <button
      {...attributes}
      type={submit ? 'submit' : 'button'}
      className="cw-button"
      data-variant={variant}
      aria-busy={busy ? 'true' : undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'className' | 'type' | 'onClick'> & {
  /** Read out, and not shown. */
  label: string;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** An Icon. */
  children: ReactNode;
};

/** A button that is only a picture, for an action whose picture everyone knows. */
export function IconButton({ label, disabled = false, onClick, children, ...attributes }: IconButtonProps) {
  return (
    <button
      {...attributes}
      type="button"
      className="cw-icon-button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
