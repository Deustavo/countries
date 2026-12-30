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
  /** Se o campo treme ao entrar em erro. Passe `false` quando o erro não vem do texto escrito. */
  shakeOnError?: boolean;
  /**
   * Texto de apoio sob o campo, anunciado a leitores de tela quando muda. Passe `''` para só
   * reservar a linha: sem a prop, ela não existe.
   */
  hint?: string;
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
 * reservado: a altura e a largura do texto não mudam quando ele aparece. A linha do texto de apoio
 * também tem altura própria, mesmo vazia.
 */
export function TextField({
  label,
  value,
  onChange,
  status = 'idle',
  shakeOnError = true,
  hint,
  className,
  'aria-describedby': describedBy,
  ...props
}: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-bold text-muted">
        {label}
      </label>
      <div
        className={cx(
          'relative',
          status === 'error' && shakeOnError && 'motion-safe:animate-shake',
        )}
      >
        <input
          {...props}
          id={id}
          type="text"
          value={value}
          aria-invalid={status === 'error' ? true : undefined}
          aria-describedby={hint === undefined ? describedBy : cx(describedBy, hintId)}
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
      {hint !== undefined && (
        // O erro muda só o tom: o vermelho não tem contraste garantido sobre o degradê do papel.
        <p
          id={hintId}
          role="status"
          className={cx(
            // A margem deixa espaço para o contorno de foco do campo.
            'mt-1 min-h-5 text-sm leading-5 font-bold',
            status === 'error' ? 'text-ink' : 'text-muted',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
