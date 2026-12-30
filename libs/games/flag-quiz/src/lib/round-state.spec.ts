import { getCountries, getCountry } from '@countries/countries';
import { seededRng } from '@countries/game-kit';
import {
  type ChoiceQuestion,
  createRound,
  type PairsQuestion,
  type Question,
  type QuizCountry,
} from './round';
import {
  answeredCount,
  attemptsLeft,
  correctCount,
  currentAnswer,
  currentQuestion,
  initialRoundState,
  type PairSide,
  roundReducer,
  type RoundAction,
  type RoundState,
  shortcutAction,
  totalQuestions,
  wrongAnswers,
} from './round-state';

const questions = createRound(getCountries(), seededRng(7), {
  types: ['flag-to-name'],
}) as ChoiceQuestion[];
const wrongCode = (i: number) =>
  questions[i].options.find((o) => o.code !== questions[i].answer.code)!.code;

function run(actions: RoundAction[], state: RoundState = initialRoundState): RoundState {
  return actions.reduce(roundReducer, state);
}

const start: RoundAction = { type: 'restart', questions, maxAttempts: 3 };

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
      response: { selectedCode: questions[0].answer.code },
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
      { type: 'restart', questions: other, maxAttempts: 3 },
    ]);
    expect(state.status).toBe('answering');
    expect(currentQuestion(state)).toBe(other[0]);
    expect(answeredCount(state)).toBe(0);
  });
});

const country = (code: string): QuizCountry => {
  const found = getCountry(code);
  if (!found) throw new Error(`país desconhecido: ${code}`);
  return found;
};
const [KE, GH, JP, NL] = ['KE', 'GH', 'JP', 'NL'].map(country);

const textQuestion = (answer: QuizCountry): Question => ({ type: 'type-name', answer });
const pairsQuestion: PairsQuestion = {
  type: 'match-pairs',
  answer: KE,
  flags: [KE, GH, JP, NL],
  names: [NL, JP, KE, GH],
};
const choice: ChoiceQuestion = { type: 'name-to-flag', answer: KE, options: [GH, KE, JP, NL] };
const startWithLimit = (maxAttempts: number, ...list: Question[]): RoundState =>
  run([{ type: 'restart', questions: list, maxAttempts }]);
const startWith = (...list: Question[]): RoundState => startWithLimit(3, ...list);

describe('escrever o nome', () => {
  const state = startWith(textQuestion(NL), textQuestion(JP));

  it('avalia o texto, aceita outro nome e o guarda sem espaços em volta', () => {
    const right = roundReducer(state, { type: 'submit-text', text: ' holanda ' });
    expect(currentAnswer(right)).toMatchObject({
      correct: true,
      response: { text: 'holanda' },
      review: [],
    });
  });

  const submit = (...texts: string[]): RoundAction[] =>
    texts.map((text) => ({ type: 'submit-text', text }));

  it('nome errado com tentativas restantes: a pergunta continua aberta', () => {
    const next = run(submit(' China '), state);
    expect(next).toMatchObject({ status: 'answering', index: 0, misses: ['China'] });
    expect(attemptsLeft(state)).toBe(3);
    expect(attemptsLeft(next)).toBe(2);
    expect(currentAnswer(next)).toBeUndefined();
    expect(answeredCount(next)).toBe(0);
    expect(wrongAnswers(next)).toEqual([]);
  });

  it('acerto na 2ª tentativa conta como acerto', () => {
    const next = run(submit('China', 'Holanda'), state);
    expect(currentAnswer(next)).toMatchObject({
      correct: true,
      response: { text: 'Holanda' },
      review: [],
    });
    expect(correctCount(next)).toBe(1);
    expect(wrongAnswers(next)).toEqual([]);
  });

  it('esgotar as tentativas conta como um erro só, com o último texto', () => {
    expect(run(submit('China', 'Peru'), state).status).toBe('answering');
    const next = run(submit('China', 'Peru', 'Chile'), state);
    expect(currentAnswer(next)).toMatchObject({ correct: false, response: { text: 'Chile' } });
    expect(answeredCount(next)).toBe(1);
    expect(wrongAnswers(next)).toEqual([NL]);
  });

  it('com o limite em 1, o primeiro nome errado encerra a pergunta', () => {
    const next = run(submit('China'), startWithLimit(1, textQuestion(NL)));
    expect(currentAnswer(next)).toMatchObject({ correct: false, review: [NL] });
  });

  it('nome já tentado, mesmo com outra grafia, não gasta tentativa', () => {
    const missed = run(submit('São Tomé'), state);
    for (const text of ['São Tomé', 'sao  tome', ' SAO-TOMÉ ']) {
      expect(roundReducer(missed, { type: 'submit-text', text })).toBe(missed);
    }
  });

  it('"Não sei" depois de errar conta como erro, mesmo com tentativas restantes', () => {
    const next = run([...submit('China'), { type: 'give-up' }], state);
    expect(currentAnswer(next)).toMatchObject({ correct: false, response: { text: '' } });
    expect(wrongAnswers(next)).toEqual([NL]);
  });

  it('a pergunta seguinte começa com todas as tentativas, e aceita os nomes já tentados', () => {
    const next = run(
      [...submit('China', 'Peru', 'Holanda'), { type: 'continue' }, ...submit('China')],
      state,
    );
    expect(next).toMatchObject({ status: 'answering', index: 1, misses: ['China'] });
    expect(attemptsLeft(next)).toBe(2);
  });

  it('uma rodada nova zera os erros e usa o limite novo', () => {
    const next = run(
      [...submit('China'), { type: 'restart', questions: [textQuestion(NL)], maxAttempts: 5 }],
      state,
    );
    expect(attemptsLeft(next)).toBe(5);
  });

  it('o limite não vale para as perguntas de escolher', () => {
    const next = run([{ type: 'select', code: 'GH' }], startWithLimit(5, choice));
    expect(currentAnswer(next)?.correct).toBe(false);
  });

  it('texto vazio ou só com espaços não é avaliado', () => {
    for (const text of ['', '   ']) {
      expect(roundReducer(state, { type: 'submit-text', text })).toBe(state);
    }
  });

  it('"Não sei" conta como erro', () => {
    const next = roundReducer(state, { type: 'give-up' });
    expect(currentAnswer(next)).toMatchObject({
      correct: false,
      response: { text: '' },
      review: [NL],
    });
  });
});

describe('ligar os pares', () => {
  const state = startWith(pairsQuestion, pairsQuestion);
  const pick = (side: PairSide, { code }: QuizCountry): RoundAction => ({
    type: 'pick',
    side,
    code,
  });
  const match = (c: QuizCountry) => [pick('flag', c), pick('name', c)];
  const pairs = (s: RoundState) => {
    if (s.status !== 'answering' && s.status !== 'feedback') throw new Error('sem pergunta');
    return s.pairs;
  };

  it('acionar outro item da mesma coluna troca a seleção, sem avaliar', () => {
    const next = run([pick('flag', KE), pick('flag', GH)], state);
    expect(pairs(next)).toMatchObject({
      selected: { side: 'flag', code: 'GH' },
      matched: [],
      attempts: [],
    });
  });

  it('acionar o item selecionado desfaz a seleção', () => {
    const next = run([pick('name', KE), pick('name', KE)], state);
    expect(pairs(next).selected).toBeUndefined();
    expect(pairs(next).matched).toEqual([]);
  });

  it('liga o par certo começando por qualquer coluna', () => {
    for (const actions of [match(KE), match(KE).reverse()]) {
      const next = run(actions, state);
      expect(next.status).toBe('answering');
      expect(pairs(next)).toMatchObject({ matched: ['KE'], attempts: [], showLastError: false });
      expect(pairs(next).selected).toBeUndefined();
    }
  });

  it('par errado: registra bandeira e nome, desfaz a seleção e some na próxima ação', () => {
    const wrong = run([pick('flag', KE), pick('name', GH)], state);
    expect(pairs(wrong)).toMatchObject({
      matched: [],
      attempts: [{ flagCode: 'KE', nameCode: 'GH' }],
      showLastError: true,
    });
    expect(pairs(wrong).selected).toBeUndefined();
    const reversed = run([pick('name', GH), pick('flag', KE)], state);
    expect(pairs(reversed).attempts).toEqual([{ flagCode: 'KE', nameCode: 'GH' }]);

    const after = roundReducer(wrong, pick('flag', KE));
    expect(pairs(after)).toMatchObject({ showLastError: false, selected: { code: 'KE' } });
    expect(pairs(after).attempts).toHaveLength(1);
  });

  it('ignora item já ligado e código que não está na pergunta', () => {
    const matched = run(match(KE), state);
    expect(roundReducer(matched, pick('flag', KE))).toBe(matched);
    expect(roundReducer(matched, pick('name', KE))).toBe(matched);
    expect(roundReducer(matched, pick('name', country('BR')))).toBe(matched);
  });

  it('termina no quarto par; sem erros, é acerto', () => {
    const next = run([KE, GH, JP, NL].flatMap(match), state);
    expect(next.status).toBe('feedback');
    expect(pairs(next).matched).toEqual(['KE', 'GH', 'JP', 'NL']);
    expect(currentAnswer(next)).toMatchObject({
      correct: true,
      response: { mistakes: 0 },
      review: [],
    });
    expect(answeredCount(next)).toBe(1);
  });

  it('com pares errados, é um erro só, e a pergunta seguinte começa sem pares', () => {
    const next = run(
      [
        ...[pick('flag', KE), pick('name', GH), pick('flag', KE), pick('name', JP)],
        ...[KE, GH, JP, NL].flatMap(match),
      ],
      state,
    );
    expect(currentAnswer(next)).toMatchObject({ correct: false, response: { mistakes: 2 } });
    expect(answeredCount(next)).toBe(1);
    expect(correctCount(next)).toBe(0);
    expect(wrongAnswers(next)).toEqual([KE, GH, JP]);
    expect(pairs(roundReducer(next, { type: 'continue' }))).toEqual({
      matched: [],
      attempts: [],
      showLastError: false,
    });
  });

  it('a revisão mostra uma vez cada país errado em mais de uma pergunta', () => {
    const next = run(
      [
        { type: 'give-up' },
        { type: 'continue' },
        ...[pick('flag', KE), pick('name', GH)],
        ...[KE, GH, JP, NL].flatMap(match),
      ],
      startWith(textQuestion(KE), pairsQuestion),
    );
    expect(wrongAnswers(next)).toEqual([KE, GH]);
  });
});

describe('rodada infinita', () => {
  const right: RoundAction = { type: 'select', code: 'KE' };
  const wrong: RoundAction = { type: 'select', code: 'GH' };
  const finish: RoundAction = { type: 'finish' };

  it('continue com `more` segue para as perguntas novas, mantendo as tentativas', () => {
    const next = run([right, { type: 'continue', more: [textQuestion(NL)] }], startWith(choice));
    expect(next.status).toBe('answering');
    expect(currentQuestion(next)).toEqual(textQuestion(NL));
    expect(totalQuestions(next)).toBe(2);
    expect(attemptsLeft(next)).toBe(3);
    expect(correctCount(next)).toBe(1);
  });

  it('continue sem `more`, ou com ele vazio, termina na última pergunta', () => {
    for (const more of [undefined, []]) {
      const next = run([right, { type: 'continue', more }], startWith(choice));
      expect(next.status).toBe('finished');
      expect(totalQuestions(next)).toBe(1);
    }
  });

  it('um segundo continue seguido é ignorado', () => {
    const more = [textQuestion(NL)];
    const next = run([right, { type: 'continue', more }], startWith(choice));
    expect(roundReducer(next, { type: 'continue', more })).toBe(next);
  });

  it('finish com o feedback na tela conta a pergunta atual', () => {
    const next = run([right, finish], startWith(choice, textQuestion(NL)));
    expect(next.status).toBe('finished');
    expect(totalQuestions(next)).toBe(1);
    expect(correctCount(next)).toBe(1);
  });

  it('finish antes de responder deixa a pergunta atual de fora', () => {
    const next = run([wrong, { type: 'continue' }, finish], startWith(choice, textQuestion(NL)));
    expect(next.status).toBe('finished');
    expect(totalQuestions(next)).toBe(1);
    expect(wrongAnswers(next)).toEqual([KE]);
  });

  it('finish com os pares pela metade não conta a pergunta nem os erros dela', () => {
    const next = run(
      [
        right,
        { type: 'continue' },
        { type: 'pick', side: 'flag', code: 'JP' },
        { type: 'pick', side: 'name', code: 'NL' },
        finish,
      ],
      startWith(choice, pairsQuestion),
    );
    expect(totalQuestions(next)).toBe(1);
    expect(wrongAnswers(next)).toEqual([]);
  });

  it('finish é ignorado sem respostas, em loading e em finished', () => {
    const finished = run([right, finish], startWith(choice));
    for (const state of [startWith(choice), initialRoundState, finished]) {
      expect(roundReducer(state, finish)).toBe(state);
    }
  });

  it('a mesma bandeira errada duas vezes conta nas duas perguntas e aparece uma vez', () => {
    const next = run([wrong, { type: 'continue' }, wrong, finish], startWith(choice, choice));
    expect(totalQuestions(next)).toBe(2);
    expect(correctCount(next)).toBe(0);
    expect(wrongAnswers(next)).toEqual([KE]);
  });
});

describe('ações que não combinam com o tipo da pergunta', () => {
  const actions: Record<string, RoundAction> = {
    select: { type: 'select', code: 'KE' },
    'submit-text': { type: 'submit-text', text: 'Quênia' },
    'give-up': { type: 'give-up' },
    pick: { type: 'pick', side: 'flag', code: 'KE' },
  };

  it.each<[string, Question, string[]]>([
    ['escolher', choice, ['select']],
    ['escrever', textQuestion(KE), ['submit-text', 'give-up']],
    ['ligar', pairsQuestion, ['pick']],
  ])('%s: devolve o mesmo estado', (_, question, accepted) => {
    const state = startWith(question);
    for (const [name, action] of Object.entries(actions)) {
      expect(roundReducer(state, action) !== state, name).toBe(accepted.includes(name));
    }
  });
});

describe('shortcutAction', () => {
  it('1–4 escolhem uma opção', () => {
    expect(shortcutAction(choice, '2')).toEqual({ type: 'select', code: 'KE' });
    expect(shortcutAction(choice, '5')).toBeUndefined();
    expect(shortcutAction(choice, 'a')).toBeUndefined();
  });

  it('nos pares, 1–4 são as bandeiras e 5–8, os nomes', () => {
    expect(shortcutAction(pairsQuestion, '1')).toEqual({ type: 'pick', side: 'flag', code: 'KE' });
    expect(shortcutAction(pairsQuestion, '7')).toEqual({ type: 'pick', side: 'name', code: 'KE' });
    expect(shortcutAction(pairsQuestion, '9')).toBeUndefined();
  });

  it('não há atalhos ao escrever', () => {
    expect(shortcutAction(textQuestion(KE), '1')).toBeUndefined();
  });
});
