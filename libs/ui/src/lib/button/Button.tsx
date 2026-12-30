import type { ComponentPropsWithRef } from 'react';
import { cx } from '../cx';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger';

export type ButtonShape = 'default' | 'square';

export type ButtonStyleOptions = {
  variant?: ButtonVariant;
  /** `square`: só um ícone, com a mesma altura do botão comum. Exige `aria-label`. */
  shape?: ButtonShape;
  fullWidth?: boolean;
};

const shapes: Record<ButtonShape, string> = {
  default: 'min-h-13 px-6 py-2',
  square: 'size-13 shrink-0',
};

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-strong text-on-brand not-aria-disabled:hover:brightness-110',
  secondary: 'border border-line-strong text-ink not-aria-disabled:hover:bg-brand-soft',
  success: 'bg-success-strong text-white not-aria-disabled:hover:brightness-110',
  danger: 'bg-danger-strong text-white not-aria-disabled:hover:brightness-110',
};

/**
 * Classes do botão, para aplicar o mesmo visual em outros elementos (ex.: um link do app).
 */
export function buttonClasses({
  variant = 'primary',
  shape = 'default',
  fullWidth = false,
}: ButtonStyleOptions = {}) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-button',
    'text-base font-bold select-none',
    'transition-[background-color,filter] duration-100',
    'not-aria-disabled:active:brightness-90',
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    shapes[shape],
    variants[variant],
    fullWidth && 'w-full',
  );
}

export type ButtonProps = ComponentPropsWithRef<'button'> & ButtonStyleOptions;

export function Button({
  variant,
  shape,
  fullWidth,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, shape, fullWidth }), className)}
      {...props}
    />
  );
}
