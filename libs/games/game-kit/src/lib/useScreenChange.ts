import { useCallback, useEffect, useState } from 'react';

/**
 * Troca de telas de um jogo: a atual desce, a mudança acontece e a próxima sobe. Passe `closing` e
 * `onClosed` à tela aberta, e `screenKey` como `key` dela: uma tela nova é montada, e sobe, a cada
 * troca.
 */
export function useScreenChange() {
  /** O que fazer quando a tela terminar de descer; enquanto existe, ela está fechando. */
  const [pending, setPending] = useState<{ next: () => void; leaves: boolean } | null>(null);
  const [screenKey, setScreenKey] = useState(0);

  const openScreen = useCallback(() => {
    setPending(null);
    setScreenKey((key) => key + 1);
    // A tela anterior pode ter ficado rolada (ex.: com a lista de países aberta).
    document.documentElement.scrollTop = 0;
  }, []);

  const onClosed = useCallback(() => {
    if (!pending) return;
    pending.next();
    // Ao sair do jogo, a tela fica embaixo até a outra página aparecer.
    if (!pending.leaves) openScreen();
  }, [pending, openScreen]);

  // Ao voltar pelo navegador, a página pode reaparecer como ficou, com a tela embaixo.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) openScreen();
    }
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [openScreen]);

  return {
    closing: pending !== null,
    onClosed,
    screenKey,
    /** Fecha a tela, chama `next`, que muda o estado, e abre a próxima. */
    closeThen: (next: () => void) => setPending({ next, leaves: false }),
    /** Fecha a tela e chama `leave`, que sai do jogo. */
    closeAndLeave: (leave: () => void) => setPending({ next: leave, leaves: true }),
  };
}
