'use client';

import { type ComponentPropsWithRef, useId } from 'react';
import { cx } from '../cx';

export type TextFieldStatus = 'idle' | 'success' | 'error';

export type TextFieldProps = Omit<
  ComponentPropsWithRef<'input'>,
  'id' | 'type' | 'value' | 'defaultValue' | 'onChange'
> & {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  /** Resultado da validação do texto. */
  status?: TextFieldStatus;
  /** Classes do bloco com rótulo e campo; as demais props vão para o `<input>`. */
  className?: string;
};

const statusClasses: Record<TextFieldStatus, string> = {
  idle: 'border-line-strong bg-canvas text-ink focus:border-brand',
  success: 'border-success bg-success-soft text-success-ink inset-ring inset-ring-success',
  error: 'border-danger bg-danger-soft text-danger-ink inset-ring inset-ring-danger',
};

const statusIcons: Record<TextFieldStatus, string> = { idle: '', success: '✓', error: '✕' };

/**
 * Campo de texto com rótulo visível e estado de validação. O ícone do estado tem espaço
 * reservado: a altura e a largura do texto não mudam quando ele aparece.
 */
export function TextField({
  label,
  value,
  onChange,
  status = 'idle',
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-bold text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type="text"
          value={value}
          aria-invalid={status === 'error' ? true : undefined}
          onChange={(event) => onChange?.(event.target.value)}
          className={cx(
            'min-h-14 w-full rounded-button border py-2 pr-11 pl-4 text-[1.3125rem] font-semibold short:min-h-12',
            'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
            statusClasses[status],
          )}
        />
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-y-0 right-4 flex items-center text-xl font-bold',
            status === 'error' ? 'text-danger-ink' : 'text-success-ink',
          )}
        >
          {statusIcons[status]}
        </span>
      </div>
    </div>
  );
}
