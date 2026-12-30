import { CloseIcon, cx, Paper } from '@countries/ui';
import type { ReactNode } from 'react';

export type GameSheetProps = {
  /** Página dupla, com dobra a partir de `md`; sem ela, uma página única e mais estreita. */
  spread?: boolean;
  children: ReactNode;
};

/**
 * Mesa e folha de papel comuns às telas do jogo. A partir de `md`, a folha tem pelo menos
 * 43rem de altura e fica centralizada por essa medida, e não pela altura real: quando o
 * conteúdo cresce (ex.: ao abrir a lista de bandeiras), ela aumenta só para baixo.
 */
export function GameSheet({ spread = false, children }: GameSheetProps) {
  return (
    <div className="flex min-h-dvh flex-col p-2 md:px-6 md:pt-[max(1.75rem,50dvh_-_21.5rem)] md:pb-7 lg:px-12">
      <Paper
        spread={spread}
        className={cx(
          'mx-auto flex w-full flex-1 flex-col md:min-h-[min(43rem,100dvh_-_3.5rem)] md:flex-none',
          spread ? 'max-w-296' : 'max-w-211',
        )}
      >
        {children}
      </Paper>
    </div>
  );
}

/** Link "×" para sair; o recuo alinha o ícone, e não a área de clique, à margem da folha. */
export function ExitLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-button text-ink hover:bg-canvas focus-visible:outline-4 focus-visible:outline-brand"
    >
      <CloseIcon />
    </a>
  );
}
