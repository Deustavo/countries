import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../cx';
import { keyRaised } from '../key';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger';

export type ButtonShape = 'default' | 'square' | 'stacked';

/** `compact`: 44 px de altura e menos margem lateral, para cabeçalhos. */
export type ButtonSize = 'default' | 'compact';

export type ButtonStyleOptions = {
  variant?: ButtonVariant;
  /**
   * `square`: só um ícone, com a mesma altura do botão comum. Exige `aria-label`.
   * `stacked`: texto com uma `ButtonCaption` embaixo, também com a mesma altura.
   */
  shape?: ButtonShape;
  /** Só vale para o formato comum: os outros têm altura própria. */
  size?: ButtonSize;
  fullWidth?: boolean;
};

const sizes: Record<ButtonSize, string> = {
  default: 'min-h-13 px-6 py-2',
  compact: 'min-h-11 px-4 py-1',
};

const shapes: Record<Exclude<ButtonShape, 'default'>, string> = {
  square: 'size-13 shrink-0 gap-2',
  stacked: 'min-h-13 flex-col px-6 py-1.5 leading-5',
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-strong text-on-brand [--key-edge:var(--color-brand-edge)] available:hover:brightness-110',
  secondary:
    'border border-ink bg-canvas text-ink [--key-edge:var(--color-ink)] available:hover:bg-brand-soft',
  success:
    'bg-success-strong text-white [--key-edge:var(--color-success-edge)] available:hover:brightness-110',
  danger:
    'bg-danger-strong text-white [--key-edge:var(--color-danger-edge)] available:hover:brightness-110',
};

/**
 * Classes do botão, para aplicar o mesmo visual em outros elementos (ex.: um link do app).
 */
export function buttonClasses({
  variant = 'primary',
  shape = 'default',
  size = 'default',
  fullWidth = false,
}: ButtonStyleOptions = {}) {
  return cx(
    keyRaised,
    'inline-flex items-center justify-center',
    'text-base font-bold select-none',
    'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    shape === 'default' ? cx('gap-2', sizes[size]) : shapes[shape],
    variants[variant],
    fullWidth && 'w-full',
  );
}

export type ButtonCaptionProps = { id?: string; children?: ReactNode };

/**
 * Segunda linha, menor, de um botão `shape: 'stacked'`. Vazia, continua ocupando o lugar, para o
 * botão não crescer quando o texto chega depois.
 */
export function ButtonCaption({ id, children }: ButtonCaptionProps) {
  return (
    <span id={id} className="block min-h-4 text-sm leading-4 font-medium">
      {children}
    </span>
  );
}

export type ButtonProps = ComponentPropsWithRef<'button'> & ButtonStyleOptions;

export function Button({
  variant,
  shape,
  size,
  fullWidth,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonClasses({ variant, shape, size, fullWidth }), className)}
      {...props}
    />
  );
}
