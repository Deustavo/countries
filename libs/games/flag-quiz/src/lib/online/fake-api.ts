/** API de mentira para testes e stories das bandeiras: a do `game-kit`, mais as perguntas e a visão. */
import { getCountries } from '@countries/countries';
import { seededRng } from '@countries/game-kit/settings';
import { createRound, type Question, type QuestionType } from '../round';
import { emptyPairs } from '../round-state';
import type { CurrentQuestion, MatchView } from './protocol';

export {
  autoReply,
  FakeApi,
  FakeSocket,
  memoryStorage,
  TICKET,
} from '@countries/game-kit/online/testing';

export const questionOf = (type: QuestionType): Question =>
  createRound(getCountries(), seededRng(7), { types: [type] })[0];

type PlayingView = Extract<MatchView, { phase: 'playing' }>;

export function playingView(
  question: Question | null,
  {
    index = 0,
    current,
    you,
    opponent,
    remainingMs = 120_000,
  }: {
    index?: number;
    current?: Partial<CurrentQuestion>;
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
      current: question && {
        question,
        pairs: emptyPairs,
        attemptsLeft: 2,
        missed: false,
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
