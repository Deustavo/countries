'use client';

import { createPlayersStore, playersLabel } from '@countries/game-kit/online/players';
import { Button, buttonClasses, ButtonCaption, type ButtonStyleOptions } from '@countries/ui';
import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { OnlineGame } from './games';
import { LeaveLink } from './home-screen';

/** Um só para a página: todos os cartões dividem a mesma consulta. */
const store = createPlayersStore({ apiUrl: process.env.NEXT_PUBLIC_MATCH_API_URL });

const style: ButtonStyleOptions = { variant: 'secondary', shape: 'stacked', fullWidth: true };

export type OnlineButtonProps = {
  /** Nome do jogo na API. */
  game: OnlineGame;
  title: string;
  href: string;
};

/**
 * "Jogar online", com os jogadores online do jogo embaixo. Com o servidor offline, é um botão
 * desabilitado que diz por quê. Até a primeira resposta, e sem JavaScript, é o link, sem número.
 */
export function OnlineButton({ game, title, href }: OnlineButtonProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const keepFocus = useKeepFocus();
  const captionId = `${game}-jogadores-online`;
  const naming = { 'aria-label': `Jogar online ${title}`, 'aria-describedby': captionId };

  if (state.status === 'offline') {
    return (
      // `aria-disabled`, e não `disabled`: o teclado e o leitor de tela ainda chegam ao motivo.
      <Button ref={keepFocus} {...style} {...naming} aria-disabled="true">
        Jogar online
        <ButtonCaption id={captionId}>Servidor offline</ButtonCaption>
      </Button>
    );
  }

  const count = state.status === 'online' ? state.players[game] : undefined;
  return (
    <LeaveLink
      ref={keepFocus}
      href={href}
      // Quem joga sozinho não baixa o modo online.
      prefetch={false}
      className={buttonClasses(style)}
      {...naming}
    >
      Jogar online
      <ButtonCaption id={captionId}>
        {count !== undefined && <span className="text-[#38bc86]">{playersLabel(count)}</span>}
      </ButtonCaption>
    </LeaveLink>
  );
}

/**
 * `ref` para um elemento que troca de tipo: o novo recebe o foco só se o antigo o tinha. O React limpa
 * o `ref` antes de tirar o elemento da página, quando ainda dá para saber onde está o foco.
 */
function useKeepFocus() {
  const hadFocus = useRef(false);
  return useCallback((element: HTMLElement | null) => {
    if (!element) return undefined;
    if (hadFocus.current) element.focus({ preventScroll: true });
    hadFocus.current = false;
    return () => {
      hadFocus.current = document.activeElement === element;
    };
  }, []);
}
