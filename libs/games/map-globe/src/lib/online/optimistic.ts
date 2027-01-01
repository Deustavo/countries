import { roundReducer, type RoundAction, type RoundState, type Target } from '../round-state';
import {
  type MapCurrentQuestion,
  type MapOwnProgress,
  type MapPlayerMessage,
  MATCH_SIZE,
} from './protocol';

const opened = (target: Target, maxAttempts: number): MapCurrentQuestion => ({
  target,
  attemptsLeft: maxAttempts,
  misses: [],
  answer: null,
  points: null,
});

/** Só o código viaja; o reducer guarda o nome, que aqui não importa (a tela o tira do mapa). */
const pick = (code: string) => ({ code, name: code });

/**
 * O que a tela mostra antes de a API confirmar uma ação, com as mesmas regras que ela usa
 * (`roundReducer`): `guess` é um toque seguido da confirmação. Os pontos ficam de fora: dependem do
 * relógio da API. O que não se aplica devolve o mesmo objeto.
 */
export function applyLocally(you: MapOwnProgress, message: MapPlayerMessage): MapOwnProgress {
  const { current, index, next } = you;
  if (!current || message.question !== index) return you;
  const maxAttempts = current.attemptsLeft + current.misses.length;

  if (message.type === 'continue') {
    // Os pontos e a próxima pergunta chegam juntos, com a confirmação da resposta.
    if (!current.answer || current.points === null) return you;
    if (index + 1 >= MATCH_SIZE) return { ...you, current: null };
    return next
      ? { ...you, index: index + 1, next: null, current: opened(next, maxAttempts) }
      : you;
  }

  if (current.answer) return you;
  const before: RoundState = {
    status: 'answering',
    questions: [current.target],
    index: 0,
    answers: [],
    maxAttempts,
    misses: current.misses.map(pick),
  };
  const { action } = message;
  const steps: RoundAction[] =
    action.type === 'guess'
      ? [{ type: 'tap', area: pick(action.code), time: 0 }, { type: 'confirm' }]
      : [action];
  const tapped = roundReducer(before, steps[0]);
  if (tapped === before) return you;
  const after = steps.slice(1).reduce(roundReducer, tapped);
  if (after.status !== 'answering' && after.status !== 'feedback') return you;
  const record = after.answers.at(0);
  const misses = after.misses.map((m) => m.code);
  return {
    ...you,
    results: record ? [...you.results, record.correct] : you.results,
    current: {
      ...current,
      misses,
      attemptsLeft: maxAttempts - misses.length,
      answer: record ? { correct: record.correct, gaveUp: record.gaveUp, misses } : null,
    },
  };
}
