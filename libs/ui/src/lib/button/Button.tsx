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
  default: 'min-h-12 px-6 py-3',
  square: 'size-12 shrink-0',
};

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-strong text-white shadow-press-brand',
  secondary: 'border-2 border-line bg-surface text-ink shadow-press hover:bg-canvas',
  success: 'bg-success-strong text-white shadow-press-success',
  danger: 'bg-danger-strong text-white shadow-press-danger',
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
    'text-base font-extrabold uppercase tracking-wide select-none',
    'transition-[transform,box-shadow,filter] duration-100',
    'hover:brightness-105 active:translate-y-1 active:shadow-none',
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:translate-y-0',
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
