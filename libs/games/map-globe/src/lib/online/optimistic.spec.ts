import { applyLocally } from './optimistic';
import type { MapCurrentQuestion, MapOwnProgress, MapPlayerMessage } from './protocol';
import { MATCH_MAX_ATTEMPTS } from './protocol';

const peru = { code: 'PE', name: 'Peru' };
const laos = { code: 'LA', name: 'Laos' };

const question = (extra: Partial<MapCurrentQuestion> = {}): MapCurrentQuestion => ({
  target: peru,
  attemptsLeft: MATCH_MAX_ATTEMPTS,
  misses: [],
  answer: null,
  points: null,
  ...extra,
});

const at = (extra: Partial<MapOwnProgress> = {}, current = question()): MapOwnProgress => ({
  index: 0,
  points: 0,
  results: [],
  current,
  next: null,
  handled: 0,
  ...extra,
});

const guess = (code: string, q = 0): MapPlayerMessage => ({
  type: 'answer',
  question: q,
  action: { type: 'guess', code },
});
const giveUp: MapPlayerMessage = { type: 'answer', question: 0, action: { type: 'give-up' } };

describe('applyLocally', () => {
  it('acerta o país', () => {
    expect(applyLocally(at(), guess('PE'))).toMatchObject({
      results: [true],
      current: {
        target: peru,
        attemptsLeft: 3,
        misses: [],
        answer: { correct: true, gaveUp: false, misses: [] },
        points: null,
      },
    });
  });

  it('erro antes da última tentativa marca o código e não revela o país', () => {
    const once = applyLocally(at(), guess('CL'));
    expect(once).toMatchObject({
      results: [],
      current: { attemptsLeft: 2, misses: ['CL'], answer: null },
    });
    expect(applyLocally(once, guess('PE')).current).toMatchObject({
      answer: { correct: true, misses: ['CL'] },
    });
  });

  it('o terceiro erro acaba em erro', () => {
    const twice = applyLocally(applyLocally(at(), guess('CL')), guess('BO'));
    expect(applyLocally(twice, guess('AR'))).toMatchObject({
      results: [false],
      current: {
        attemptsLeft: 0,
        misses: ['CL', 'BO', 'AR'],
        answer: { correct: false, gaveUp: false, misses: ['CL', 'BO', 'AR'] },
      },
    });
  });

  it('"Não sei" acaba em erro', () => {
    const once = applyLocally(at(), guess('CL'));
    expect(applyLocally(once, giveUp)).toMatchObject({
      results: [false],
      current: { attemptsLeft: 2, answer: { correct: false, gaveUp: true, misses: ['CL'] } },
    });
  });

  it('ignora um país já errado', () => {
    const once = applyLocally(at(), guess('CL'));
    expect(applyLocally(once, guess('CL'))).toBe(once);
  });

  it('ignora a pergunta que não é a atual e a pergunta já respondida', () => {
    const you = at();
    expect(applyLocally(you, guess('PE', 1))).toBe(you);
    const done = applyLocally(you, guess('PE'));
    expect(applyLocally(done, guess('CL'))).toBe(done);
    expect(applyLocally(done, giveUp)).toBe(done);
  });

  it('só avança com os pontos confirmados', () => {
    const go: MapPlayerMessage = { type: 'continue', question: 0 };
    const answer = { correct: true, gaveUp: false, misses: [] };
    const waiting = at({ results: [true], next: laos }, question({ answer }));
    expect(applyLocally(waiting, go)).toBe(waiting);
    const ready = at({ results: [true], next: laos }, question({ answer, points: 180 }));
    expect(applyLocally(ready, go)).toMatchObject({
      index: 1,
      next: null,
      current: { target: laos, attemptsLeft: 3, misses: [], answer: null, points: null },
    });
    expect(applyLocally(ready, { ...go, question: 1 })).toBe(ready);
    // Sem resposta, "Continuar" não vale.
    const open = at({ next: laos });
    expect(applyLocally(open, go)).toBe(open);
  });

  it('termina depois da última pergunta', () => {
    const answer = { correct: false, gaveUp: true, misses: [] };
    const last = at({ index: 9, points: 900 }, question({ answer, points: 0 }));
    expect(applyLocally(last, { type: 'continue', question: 9 })).toMatchObject({
      index: 9,
      points: 900,
      current: null,
    });
  });
});
