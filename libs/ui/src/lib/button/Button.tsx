import type { ComponentPropsWithRef } from 'react';
import { cx } from '../cx';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger';

export type ButtonStyleOptions = {
  variant?: ButtonVariant;
  fullWidth?: boolean;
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
export function buttonClasses({ variant = 'primary', fullWidth = false }: ButtonStyleOptions = {}) {
  return cx(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-button px-6 py-3',
    'text-base font-extrabold uppercase tracking-wide select-none',
    'transition-[transform,box-shadow,filter] duration-100',
    'hover:brightness-105 active:translate-y-1 active:shadow-none',
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:translate-y-0',
    variants[variant],
    fullWidth && 'w-full',
  );
}

export type ButtonProps = ComponentPropsWithRef<'button'> & ButtonStyleOptions;

export function Button({ variant, fullWidth, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, fullWidth }), className)}
      {...props}
    />
  );
}
