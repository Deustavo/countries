import { useEffect, useState, useSyncExternalStore } from 'react';
import { type AnsweredQuestion, MatchClient, type MatchClientOptions } from './match-client';

/** Procura adversário assim que a tela monta e fecha a conexão ao desmontar. As opções valem só na montagem. */
export function useMatch<Current extends AnsweredQuestion, Question, Mistake, Action>(
  options: MatchClientOptions<Current, Question, Action>,
) {
  const [client] = useState(() => new MatchClient<Current, Question, Mistake, Action>(options));
  const state = useSyncExternalStore(client.subscribe, client.getState, client.getState);

  useEffect(() => {
    client.start();
    // Ao voltar pelo navegador, a página pode reaparecer como ficou, com a conexão já fechada.
    const onPageShow = ({ persisted }: PageTransitionEvent) => {
      if (persisted) client.start();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('pageshow', onPageShow);
      client.stop();
    };
  }, [client]);

  return { state, client };
}

/** Relógio que atualiza a tela enquanto algo conta tempo; o mesmo de `MatchClient`. */
export function useNow(now: () => number, active = true): number {
  const [time, setTime] = useState(now);
  useEffect(() => {
    if (!active) return;
    setTime(now());
    const timer = setInterval(() => setTime(now()), 200);
    return () => clearInterval(timer);
  }, [now, active]);
  return time;
}
