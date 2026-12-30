import { seededRng } from '@countries/game-kit/settings';
import { feedbackMessage, missMessage } from './messages';
import { createRound, nextEndless } from './round';
import {
  areaStates,
  CONFIRM_DELAY,
  correctCount,
  initialRoundState,
  type RoundAction,
  roundReducer,
  type RoundState,
  type Target,
  wrongCountries,
} from './round-state';

const country = (code: string, name: string): Target => ({ code, name });
const BO = country('BO', 'Bolívia');
const PY = country('PY', 'Paraguai');
const BR = country('BR', 'Brasil');
const AZ = country('AZ', 'Azerbaijão');

const run = (state: RoundState, ...actions: RoundAction[]) => actions.reduce(roundReducer, state);
const start = (questions = [BO, AZ], maxAttempts = 3) =>
  run(initialRoundState, { type: 'restart', questions, maxAttempts });
const tap = (area: Target, time = 0): RoundAction => ({ type: 'tap', area, time });
const confirm: RoundAction = { type: 'confirm' };
const giveUp: RoundAction = { type: 'give-up' };
/** Seleciona e confirma. */
const answer = (...areas: Target[]) => areas.flatMap((a) => [tap(a), confirm]);
const colors = (state: RoundState) => Object.fromEntries(areaStates(state));
const misses = (state: RoundState) => ('misses' in state ? state.misses.map((m) => m.code) : []);

describe('selecionar', () => {
  it('no começo, nenhum país tem destaque', () => {
    expect(colors(start())).toEqual({});
  });

  it('o primeiro toque só seleciona, sem gastar tentativa', () => {
    const state = run(start(), tap(PY));
    expect(state).toMatchObject({ status: 'answering', misses: [], answers: [] });
    expect(colors(state)).toEqual({ PY: 'selected' });
  });

  it('outro toque troca a seleção', () => {
    expect(colors(run(start(), tap(PY), tap(BO, 2000)))).toEqual({ BO: 'selected' });
  });

  it('país que já errou não é selecionado de novo nem gasta tentativa', () => {
    const missed = run(start(), ...answer(PY));
    expect(run(missed, tap(PY, 9000))).toBe(missed);
    const other = run(missed, tap(BR, 9000));
    expect(run(other, tap(PY, 9500))).toBe(other);
  });
});

describe('confirmar', () => {
  it('pelo botão', () => {
    expect(run(start(), ...answer(BO))).toMatchObject({
      status: 'feedback',
      answers: [{ country: BO, correct: true }],
    });
  });

  it('com um segundo toque, depois do intervalo', () => {
    expect(run(start(), tap(BO, 100), tap(BO, 100 + CONFIRM_DELAY)).status).toBe('feedback');
  });

  it('um toque duplo só seleciona', () => {
    const selected = run(start(), tap(BO, 100));
    expect(run(selected, tap(BO, 100 + CONFIRM_DELAY - 1))).toBe(selected);
  });

  it('o intervalo recomeça ao trocar de país', () => {
    const state = run(start(), tap(BO, 0), tap(PY, 1000), tap(BO, 2000), tap(BO, 2200));
    expect(colors(state)).toEqual({ BO: 'selected' });
  });

  it('sem nada selecionado, não faz nada', () => {
    const state = start();
    expect(run(state, confirm)).toBe(state);
  });

  it('a resposta desfaz a seleção', () => {
    const state = run(start(), ...answer(PY));
    expect(colors(state)).toEqual({ PY: 'wrong' });
    expect(run(state, confirm)).toBe(state);
  });
});

describe('tentativas', () => {
  it('um erro mantém a pergunta aberta e avisa quantas restam', () => {
    const state = run(start(), ...answer(PY));
    expect(state).toMatchObject({ status: 'answering', index: 0, answers: [] });
    expect(missMessage([PY], 3)).toBe('Você escolheu: Paraguai. Restam 2 tentativas.');
    expect(missMessage([BR, PY], 3)).toBe('Você escolheu: Paraguai. Resta 1 tentativa.');
    expect(missMessage([], 3)).toBe('');
  });

  it('acertar depois de errar é acerto, e o errado continua em vermelho', () => {
    const state = run(start(), ...answer(PY, BO));
    expect(state).toMatchObject({ status: 'feedback', answers: [{ correct: true }] });
    expect(colors(state)).toEqual({ PY: 'wrong', BO: 'correct' });
  });

  it('a última tentativa errada encerra a pergunta', () => {
    const state = run(start([AZ], 2), ...answer(PY, BR));
    expect(state).toMatchObject({ status: 'feedback', answers: [{ correct: false }] });
    expect(colors(state)).toEqual({ PY: 'wrong', BR: 'wrong', AZ: 'correct' });
    if (state.status === 'feedback')
      expect(feedbackMessage(state.answers[0])).toBe(
        'Você escolheu: Brasil. O certo é: Azerbaijão.',
      );
  });

  it('com uma tentativa só, o primeiro erro encerra', () => {
    expect(run(start([AZ], 1), ...answer(BR)).status).toBe('feedback');
  });

  it('infinitas: 5 erros, e a pergunta continua aberta', () => {
    const areas = ['A', 'B', 'C', 'D', 'E'].map((c) => country(c, c));
    const state = run(start([AZ], Infinity), ...answer(...areas));
    expect(state.status).toBe('answering');
    expect(misses(state)).toHaveLength(5);
    expect(missMessage(areas, Infinity)).toBe('Você escolheu: E. Tente de novo.');
  });

  it('"Não sei" é erro, com ou sem país selecionado', () => {
    for (const before of [[], [tap(BO)]]) {
      const state = run(start(), ...before, giveUp);
      expect(state).toMatchObject({
        status: 'feedback',
        answers: [{ correct: false, gaveUp: true, misses: [] }],
      });
      expect(colors(state)).toEqual({ BO: 'correct' });
    }
  });

  it('"Não sei" depois de errar mostra só a resposta', () => {
    const state = run(start(), ...answer(PY), giveUp);
    if (state.status !== 'feedback') throw new Error(state.status);
    expect(feedbackMessage(state.answers[0])).toBe('O certo é: Bolívia.');
  });

  it('a contagem recomeça na pergunta seguinte, e as cores somem', () => {
    const state = run(start(), ...answer(PY, BO), { type: 'continue' });
    expect(state).toMatchObject({ status: 'answering', index: 1, misses: [] });
    expect(colors(state)).toEqual({});
  });
});

describe('rodada', () => {
  it('durante o feedback, o globo não aceita respostas', () => {
    const state = run(start(), ...answer(BO));
    for (const action of [tap(PY, 9000), confirm, giveUp]) expect(run(state, action)).toBe(state);
  });

  it('"Continuar" só vale depois da resposta; na última, termina', () => {
    const state = start();
    expect(run(state, { type: 'continue' })).toBe(state);
    const end = run(state, giveUp, { type: 'continue' }, ...answer(AZ), { type: 'continue' });
    if (end.status !== 'finished') throw new Error(end.status);
    expect(end.answers).toHaveLength(2);
    expect(correctCount(end.answers)).toBe(1);
    expect(wrongCountries(end.answers)).toEqual([BO]);
  });

  it('infinita: "Continuar" com mais perguntas não termina', () => {
    const state = run(start([BO]), giveUp, { type: 'continue', more: [AZ] });
    expect(state).toMatchObject({ status: 'answering', index: 1 });
  });

  it('"Encerrar" conta só as respondidas e não vale sem nenhuma', () => {
    const state = start([BO]);
    expect(run(state, { type: 'finish' })).toBe(state);
    const more: RoundAction = { type: 'continue', more: [BO] };
    const end = run(state, giveUp, more, giveUp, more, tap(PY), { type: 'finish' });
    if (end.status !== 'finished') throw new Error(end.status);
    expect(end.answers).toHaveLength(2);
    // Errado duas vezes, aparece uma só para revisar.
    expect(wrongCountries(end.answers)).toEqual([BO]);
  });
});

describe('sorteio', () => {
  const pool = [BO, PY, BR, AZ];

  it('a rodada tem países distintos do conjunto', () => {
    const round = createRound(pool, seededRng(1), 4);
    expect(new Set(round.map((c) => c.code)).size).toBe(4);
  });

  it('infinita: com 4 países, nenhum volta nas 2 perguntas seguintes', () => {
    const rng = seededRng(3);
    const drawn: Target[] = [];
    for (let i = 0; i < 60; i++) drawn.push(nextEndless(pool, drawn, rng));
    drawn.forEach((c, i) => expect(drawn.slice(Math.max(0, i - 2), i)).not.toContainEqual(c));
  });
});
