import { getCountries } from '@countries/countries';
import { createRound } from './round';
import {
  answeredCount,
  correctCount,
  currentAnswer,
  currentQuestion,
  initialRoundState,
  roundReducer,
  type RoundAction,
  type RoundState,
  wrongAnswers,
} from './round-state';
import { seededRng } from './rng';

const questions = createRound(getCountries(), seededRng(7));
const wrongCode = (i: number) =>
  questions[i].options.find((o) => o.code !== questions[i].answer.code)!.code;

function run(actions: RoundAction[], state: RoundState = initialRoundState): RoundState {
  return actions.reduce(roundReducer, state);
}

const start: RoundAction = { type: 'restart', questions };

describe('roundReducer', () => {
  it('começa em loading e restart inicia a rodada em answering', () => {
    expect(initialRoundState.status).toBe('loading');
    const state = run([start]);
    expect(state.status).toBe('answering');
    expect(currentQuestion(state)).toBe(questions[0]);
    expect(answeredCount(state)).toBe(0);
  });

  it('select certo vai para feedback e registra acerto', () => {
    const state = run([start, { type: 'select', code: questions[0].answer.code }]);
    expect(state.status).toBe('feedback');
    expect(currentAnswer(state)).toMatchObject({
      correct: true,
      selectedCode: questions[0].answer.code,
    });
    expect(correctCount(state)).toBe(1);
    expect(answeredCount(state)).toBe(1);
  });

  it('select errado vai para feedback e registra erro', () => {
    const state = run([start, { type: 'select', code: wrongCode(0) }]);
    expect(state.status).toBe('feedback');
    expect(currentAnswer(state)?.correct).toBe(false);
    expect(correctCount(state)).toBe(0);
    expect(wrongAnswers(state)).toEqual([questions[0].answer]);
  });

  it('ignora select fora de answering', () => {
    const feedback = run([start, { type: 'select', code: wrongCode(0) }]);
    expect(roundReducer(feedback, { type: 'select', code: questions[0].answer.code })).toBe(
      feedback,
    );
    expect(roundReducer(initialRoundState, { type: 'select', code: 'BR' })).toBe(initialRoundState);
  });

  it('ignora select de código que não está nas opções', () => {
    const answering = run([start]);
    expect(roundReducer(answering, { type: 'select', code: 'XX' })).toBe(answering);
  });

  it('ignora continue fora de feedback', () => {
    const answering = run([start]);
    expect(roundReducer(answering, { type: 'continue' })).toBe(answering);
  });

  it('continue avança para a próxima pergunta sem seleção', () => {
    const state = run([start, { type: 'select', code: wrongCode(0) }, { type: 'continue' }]);
    expect(state.status).toBe('answering');
    expect(currentQuestion(state)).toBe(questions[1]);
    expect(currentAnswer(state)).toBeUndefined();
  });

  it('após a 10ª pergunta vai para finished com a contagem de acertos e erros', () => {
    const actions: RoundAction[] = [start];
    questions.forEach((q, i) => {
      // erra as perguntas 2 e 5 (índices 1 e 4)
      actions.push({ type: 'select', code: i === 1 || i === 4 ? wrongCode(i) : q.answer.code });
      actions.push({ type: 'continue' });
    });
    const state = run(actions);
    expect(state.status).toBe('finished');
    expect(correctCount(state)).toBe(8);
    expect(answeredCount(state)).toBe(10);
    expect(wrongAnswers(state)).toEqual([questions[1].answer, questions[4].answer]);
    expect(roundReducer(state, { type: 'continue' })).toBe(state);
  });

  it('restart recomeça de qualquer estado com contagem zerada', () => {
    const other = createRound(getCountries(), seededRng(8));
    const state = run([
      start,
      { type: 'select', code: wrongCode(0) },
      { type: 'restart', questions: other },
    ]);
    expect(state.status).toBe('answering');
    expect(currentQuestion(state)).toBe(other[0]);
    expect(answeredCount(state)).toBe(0);
  });
});
