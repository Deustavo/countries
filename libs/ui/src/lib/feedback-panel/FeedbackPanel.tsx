'use client';

import { useEffect, useRef } from 'react';
import { Button } from '../button/Button';
import { cx } from '../cx';

export type FeedbackPanelProps = {
  variant: 'success' | 'error';
  title: string;
  message?: string;
  continueLabel?: string;
  onContinue: () => void;
  /** Move o foco para "Continuar" ao aparecer (padrão: sim). */
  autoFocus?: boolean;
  className?: string;
};

const styles = {
  success: { panel: 'bg-success-soft text-success-ink', button: 'success', icon: '✓' },
  error: { panel: 'bg-danger-soft text-danger-ink', button: 'danger', icon: '✕' },
} as const;

/** Painel de feedback que desliza de baixo, com mensagem e botão "Continuar". */
export function FeedbackPanel({
  variant,
  title,
  message,
  continueLabel = 'Continuar',
  onContinue,
  autoFocus = true,
  className,
}: FeedbackPanelProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const style = styles[variant];

  useEffect(() => {
    // O painel começa a animação fora da tela; sem preventScroll o navegador rolaria até ele.
    if (autoFocus) buttonRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  return (
    <section
      aria-label="Resultado da resposta"
      className={cx('w-full motion-safe:animate-slide-up', style.panel, className)}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3" role="status">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl font-black"
          >
            {style.icon}
          </span>
          <div>
            <p className="text-xl font-extrabold">{title}</p>
            {message && <p className="font-bold">{message}</p>}
          </div>
        </div>
        <Button ref={buttonRef} variant={style.button} className="sm:min-w-40" onClick={onContinue}>
          {continueLabel}
        </Button>
      </div>
    </section>
  );
}
