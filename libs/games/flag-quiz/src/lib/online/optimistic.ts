import type { Question } from '../round';
import { emptyPairs, roundReducer, type RoundState } from '../round-state';
import { type CurrentQuestion, MATCH_SIZE, type OwnProgress, type PlayerMessage } from './protocol';

const opened = (question: Question, maxAttempts: number): CurrentQuestion => ({
  question,
  pairs: emptyPairs,
  attemptsLeft: maxAttempts,
  missed: false,
  misses: [],
  answer: null,
  points: null,
});

/**
 * O que a tela mostra antes de a API confirmar uma ação, com as mesmas regras que ela usa
 * (`roundReducer`). Os pontos ficam de fora: dependem do relógio da API. O que não se aplica devolve o
 * mesmo objeto.
 */
export function applyLocally(you: OwnProgress, message: PlayerMessage): OwnProgress {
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
    questions: [current.question],
    index: 0,
    answers: [],
    pairs: current.pairs,
    maxAttempts,
    misses: current.misses,
  };
  const after = roundReducer(before, message.action);
  if (after === before || (after.status !== 'answering' && after.status !== 'feedback')) return you;
  const answer = after.answers.at(0) ?? null;
  return {
    ...you,
    results: answer ? [...you.results, answer.correct] : you.results,
    current: {
      ...current,
      pairs: after.pairs,
      misses: after.misses,
      missed: after.misses.length > 0,
      attemptsLeft: maxAttempts - after.misses.length,
      answer,
    },
  };
}
