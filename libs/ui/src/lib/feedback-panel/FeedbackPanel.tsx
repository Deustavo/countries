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
  /** Mantém a faixa colorida e compacta também em telas largas, para telas sem lugar no fluxo. */
  band?: boolean;
  className?: string;
};

const styles = {
  success: {
    panel: 'border-success bg-success-soft text-success-ink',
    badge: 'bg-success-strong',
    icon: '✓',
  },
  error: {
    panel: 'border-danger bg-danger-soft text-danger-ink',
    badge: 'bg-danger-strong',
    icon: '✕',
  },
} as const;

/**
 * Resultado de uma resposta, com mensagem e botão "Continuar". Abaixo de `md` é uma faixa de
 * fundo liso que desliza de baixo; a partir de `md`, fica no fluxo, sem fundo. Em celulares
 * baixos (`short`) ela é mais compacta, com o botão ao lado do texto.
 *
 * Quem usa posiciona por `className` (ex.: `max-md:fixed max-md:inset-x-0 max-md:bottom-0`)
 * e reserva a altura, para o painel aparecer sem deslocar o resto da tela.
 */
export function FeedbackPanel({
  variant,
  title,
  message,
  continueLabel = 'Continuar',
  onContinue,
  autoFocus = true,
  band = false,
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
      className={cx(
        'w-full border-t-2 motion-safe:animate-slide-up',
        !band && 'md:border-t-0 md:bg-transparent md:text-ink md:motion-safe:animate-fade-in',
        style.panel,
        className,
      )}
    >
      <div
        className={cx(
          'flex flex-col gap-3 px-4 py-4 short:flex-row short:items-center short:justify-between short:py-3 sm:flex-row sm:items-center sm:justify-between',
          band
            ? 'mx-auto max-w-3xl flat:py-3'
            : 'md:flex-col md:items-stretch md:p-0 lg:flex-row lg:items-center',
        )}
      >
        <div className="flex min-w-0 items-center gap-3" role="status">
          <span
            aria-hidden="true"
            className={cx(
              'flex size-9 shrink-0 short:hidden items-center justify-center rounded-full text-xl font-bold text-white',
              style.badge,
            )}
          >
            {style.icon}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-xl leading-tight font-bold short:text-lg lg:text-2xl">{title}</p>
            {message && <p className="short:text-sm short:leading-tight">{message}</p>}
          </div>
        </div>
        <Button
          ref={buttonRef}
          className="shrink-0"
          onClick={onContinue}
          // O Enter que deu a resposta pode continuar pressionado quando o foco chega aqui: só
          // um novo acionamento continua.
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
          }}
        >
          {continueLabel}
        </Button>
      </div>
    </section>
  );
}
