import type { QuestionType } from '../round';
import { playingView, questionOf } from './fake-api';
import { applyLocally } from './optimistic';
import type { OwnProgress } from './protocol';

const at = (type: QuestionType, extra: Partial<OwnProgress> = {}) =>
  playingView(questionOf(type), { you: extra }).you;
const answered = (type: QuestionType, extra: Partial<OwnProgress> = {}) => {
  const you = at(type, { results: [true], ...extra });
  const { current } = you;
  if (!current) throw new Error('sem pergunta');
  const { question } = current;
  const answer = { question, correct: true, response: { text: 'x' }, review: [] };
  return { ...you, current: { ...current, answer, points: 150 } };
};

describe('applyLocally', () => {
  it('conta as tentativas de "Escrever o nome" como a API', () => {
    const write = (you: OwnProgress, text: string) =>
      applyLocally(you, { type: 'answer', question: 0, action: { type: 'submit-text', text } });
    const once = write(at('type-name'), 'Atlântida');
    expect(once.current).toMatchObject({ attemptsLeft: 1, missed: true, answer: null });
    // Repetir o mesmo nome não gasta tentativa.
    expect(write(once, 'atlantida')).toBe(once);
    expect(write(once, 'Lemúria')).toMatchObject({
      results: [false],
      current: { attemptsLeft: 0, answer: { correct: false }, points: null },
    });
  });

  it('liga os pares um a um', () => {
    const you = at('match-pairs');
    const code = you.current?.question.answer.code ?? '';
    const pick = (from: OwnProgress, side: 'flag' | 'name') =>
      applyLocally(from, { type: 'answer', question: 0, action: { type: 'pick', side, code } });
    const selected = pick(you, 'flag');
    expect(selected.current?.pairs.selected).toEqual({ side: 'flag', code });
    expect(pick(selected, 'name').current?.pairs.matched).toEqual([code]);
  });

  it('só avança com os pontos confirmados', () => {
    const next = questionOf('name-to-flag');
    const ready = answered('type-name', { next });
    const go = { type: 'continue', question: 0 } as const;
    expect(applyLocally(ready, go)).toMatchObject({
      index: 1,
      next: null,
      current: { question: next, attemptsLeft: 2, misses: [], answer: null },
    });
    const { current } = ready;
    const waiting = { ...ready, current: current && { ...current, points: null } };
    expect(applyLocally(waiting, go)).toBe(waiting);
    expect(applyLocally(ready, { ...go, question: 1 })).toBe(ready);
  });

  it('termina depois da última pergunta', () => {
    const last = answered('type-name', { index: 9, points: 900 });
    expect(applyLocally(last, { type: 'continue', question: 9 })).toMatchObject({
      index: 9,
      points: 900,
      current: null,
    });
  });
});
