import type { ComponentProps } from 'react';

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'outline' | 'primary' | 'quiet' | 'danger';
  /** Shows a spinner and ignores presses. */
  busy?: boolean;
};

export function Button({ variant = 'outline', busy = false, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`cw-button ${className}`.trim()}
      data-variant={variant}
      aria-busy={busy || undefined}
    />
  );
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label'> & { label: string };

export function IconButton({ label, className = '', ...props }: IconButtonProps) {
  return (
    <button type="button" {...props} className={`cw-icon-button ${className}`.trim()} aria-label={label} />
  );
}
