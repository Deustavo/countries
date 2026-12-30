import { CloseIcon, cx, Paper } from '@countries/ui';
import { type MouseEvent, type ReactNode, useEffect, useRef } from 'react';

export type GameSheetProps = {
  /** Página dupla, com dobra a partir de `md`; sem ela, uma página única e mais estreita. */
  spread?: boolean;
  /** Faz a folha descer até sair da tela; enquanto isso, ela não responde a nada. */
  closing?: boolean;
  /** Chamado quando a folha terminou de descer (na hora, com movimento reduzido). */
  onClosed?: () => void;
  children: ReactNode;
};

/**
 * Mesa e folha de papel comuns às telas do jogo. A partir de `md`, a folha tem pelo menos
 * 43rem de altura e fica centralizada por essa medida, e não pela altura real: quando o
 * conteúdo cresce (ex.: ao abrir a lista de bandeiras), ela aumenta só para baixo.
 *
 * A folha sobe ao ser montada e desce com `closing`. Parada, ela não tem `translate`, que
 * prenderia a ela os filhos `fixed`. A mesa corta o que está fora: a folha abaixo da tela não
 * cria rolagem.
 */
export function GameSheet({ spread = false, closing = false, onClosed, children }: GameSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!closing) return;
    let active = true;
    // Sem transição (movimento reduzido, jsdom), a lista é vazia e o fim é imediato.
    const animations = sheetRef.current?.getAnimations?.() ?? [];
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active) onClosed?.();
    });
    return () => {
      active = false;
    };
  }, [closing, onClosed]);

  return (
    <div className="overflow-clip">
      <div
        ref={sheetRef}
        data-game-sheet=""
        inert={closing}
        className={cx(
          'flex min-h-dvh flex-col p-2 md:px-6 md:pt-[max(1.75rem,50dvh_-_21.5rem)] md:pb-7 lg:px-12',
          'motion-safe:transition-[translate] motion-safe:starting:[translate:0_100%]',
          // `duration-*` também só com `motion-safe:`: sozinho, ele anima todas as propriedades.
          closing
            ? '[translate:0_100%] motion-safe:duration-300 motion-safe:ease-in'
            : 'motion-safe:duration-500 motion-safe:ease-out',
        )}
      >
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
    </div>
  );
}

/**
 * Clique de um link de saída: chama `onExit` no lugar da navegação, para a folha descer antes.
 * Abrir em outra aba ou janela (Ctrl, Shift…) continua com o navegador.
 */
export function exitLinkHandler(onExit?: () => void) {
  return (event: MouseEvent) => {
    if (!onExit || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onExit();
  };
}

/** O recuo alinha o ícone, e não a área de clique, à margem da folha. */
const EXIT_CLASSES =
  '-ml-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-button text-ink hover:bg-canvas focus-visible:outline-4 focus-visible:outline-brand';

export type ExitLinkProps = { href: string; label: string; onExit?: () => void };

/** "×" que sai direto para `href`. */
export function ExitLink({ href, label, onExit }: ExitLinkProps) {
  return (
    <a href={href} aria-label={label} onClick={exitLinkHandler(onExit)} className={EXIT_CLASSES}>
      <CloseIcon />
    </a>
  );
}

/** "×" que pede confirmação antes de sair: é um botão, porque abre uma janela. */
export function ExitButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      onClick={onClick}
      className={EXIT_CLASSES}
    >
      <CloseIcon />
    </button>
  );
}
