'use client';

import { type ReactNode, useId, useState } from 'react';
import { cx } from '../cx';

export type DisclosureProps = {
  /** Título acionável, sempre visível. */
  title: ReactNode;
  children: ReactNode;
  /** Se começa aberta (padrão: fechada). */
  defaultOpen?: boolean;
  className?: string;
};

/**
 * Seção recolhível: um título que mostra ou esconde o conteúdo, animando a altura.
 * Com movimento reduzido no sistema, a mudança é imediata.
 */
export function Disclosure({ title, children, defaultOpen = false, className }: DisclosureProps) {
  const contentId = useId();
  const [open, setOpen] = useState(defaultOpen);
  // Os filhos só são montados na primeira abertura (não carregam imagens à toa) e
  // continuam montados depois, para a animação de fechar e para não perder estado.
  const [mounted, setMounted] = useState(defaultOpen);

  const toggle = () => {
    setMounted(true);
    setOpen(!open);
  };

  return (
    <div className={cx('rounded-button border border-line-strong bg-canvas', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={toggle}
        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 rounded-button px-4 py-3 text-left text-base font-bold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span>{title}</span>
        <span
          aria-hidden="true"
          className={cx(
            'text-muted motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out',
            open && 'rotate-180',
          )}
        >
          ▾
        </span>
      </button>

      {/* `inert` vale assim que fecha; `visibility` só muda no fim da transição. */}
      <div
        id={contentId}
        inert={!open}
        className={cx(
          'grid motion-safe:transition-[grid-template-rows,visibility] motion-safe:duration-250 motion-safe:ease-out',
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {/* O padding fica dentro do corte, para o contorno de foco caber. */}
          {mounted && <div className="border-t border-line p-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}
