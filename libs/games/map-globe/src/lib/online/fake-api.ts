/** API de mentira para testes e stories do mapa: a do `game-kit`, mais a visão da partida do mapa. */
import { getCountry } from '@countries/countries';
import { MATCH_MAX_ATTEMPTS } from '../config';
import type { MapCurrentQuestion, MapMatchView, Target } from './protocol';

export {
  autoReply,
  FakeApi,
  FakeSocket,
  memoryStorage,
  TICKET,
} from '@countries/game-kit/online/testing';

/** País do catálogo como a API o pergunta. */
export function countryOf(code: string): Target {
  const country = getCountry(code);
  if (!country) throw new Error(`País desconhecido: ${code}`);
  return { code: country.code, name: country.name };
}

type PlayingView = Extract<MapMatchView, { phase: 'playing' }>;
type FinishedView = Extract<MapMatchView, { phase: 'finished' }>;

/** Partida em andamento, com `target` na pergunta atual (`null`: já terminou e espera o outro). */
export function playingView(
  target: Target | null,
  {
    index = 0,
    current,
    you,
    opponent,
    remainingMs = 120_000,
  }: {
    index?: number;
    current?: Partial<MapCurrentQuestion>;
    you?: Partial<PlayingView['you']>;
    opponent?: Partial<PlayingView['opponent']>;
    remainingMs?: number;
  } = {},
): PlayingView {
  return {
    phase: 'playing',
    remainingMs,
    you: {
      index,
      points: 0,
      results: Array.from({ length: index }, () => true),
      current: target && {
        target,
        attemptsLeft: MATCH_MAX_ATTEMPTS,
        misses: [],
        answer: null,
        points: null,
        ...current,
      },
      next: null,
      handled: 0,
      ...you,
    },
    opponent: { index: 0, done: false, connected: true, ...opponent },
  };
}

/** Partida terminada; por padrão, vitória com os erros em `mistakes`. */
export function finishedView(extra: Partial<FinishedView> = {}): FinishedView {
  return {
    phase: 'finished',
    reason: 'completed',
    outcome: 'win',
    you: { points: 1_240, correct: 8, mistakes: [countryOf('LA'), countryOf('PY')] },
    opponent: { points: 980, correct: 7 },
    ...extra,
  };
}
