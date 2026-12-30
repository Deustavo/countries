import { normalizeName } from '@countries/countries';
import { isAcceptedName } from './answer-text';
import type { Question, QuizCountry } from './round';

/** Colunas de "Ligar os pares". */
export type PairSide = 'flag' | 'name';

/** Andamento de "Ligar os pares"; nos outros tipos, fica sempre vazio. */
export type PairsProgress = {
  selected?: { side: PairSide; code: string };
  /** Códigos dos pares certos, na ordem em que foram ligados. */
  matched: string[];
  /** Só as tentativas erradas. */
  attempts: { flagCode: string; nameCode: string }[];
  /** Se a última tentativa errada ainda deve aparecer: até a próxima ação do usuário. */
  showLastError: boolean;
};

export type AnswerResponse =
  /** Opção escolhida, nos dois tipos de escolha. */
  | { selectedCode: string }
  /** Texto escrito; vazio para "Não sei". */
  | { text: string }
  /** Quantos pares errados foram tentados. */
  | { mistakes: number };

export type AnswerRecord = {
  question: Question;
  correct: boolean;
  response: AnswerResponse;
  /** Países para a revisão do resultado; pode ter repetidos. */
  review: QuizCountry[];
};

type OpenRound = {
  questions: Question[];
  index: number;
  answers: AnswerRecord[];
  pairs: PairsProgress;
  /** Quantos nomes cada pergunta "Escrever o nome" aceita antes de contar como erro; `Infinity`: sem limite. */
  maxAttempts: number;
  /** Nomes errados já tentados na pergunta atual de "Escrever o nome". */
  misses: string[];
};

export type RoundState =
  /** Antes do primeiro sorteio (no servidor e antes de montar no cliente). */
  | { status: 'loading' }
  | ({ status: 'answering' } & OpenRound)
  | ({ status: 'feedback' } & OpenRound)
  | { status: 'finished'; questions: Question[]; answers: AnswerRecord[] };

/** Ações que respondem à pergunta, no todo ou em parte. */
export type AnswerAction =
  | { type: 'select'; code: string }
  | { type: 'submit-text'; text: string }
  | { type: 'give-up' }
  | { type: 'pick'; side: PairSide; code: string };

export type RoundAction =
  | AnswerAction
  /** `more`: perguntas novas, na rodada infinita, que entram no fim da rodada. */
  | { type: 'continue'; more?: Question[] }
  /** Encerra a rodada antes do fim, só com as perguntas já respondidas. */
  | { type: 'finish' }
  | { type: 'restart'; questions: Question[]; maxAttempts: number };

export const initialRoundState: RoundState = { status: 'loading' };

export const emptyPairs: PairsProgress = { matched: [], attempts: [], showLastError: false };

type AnsweringState = Extract<RoundState, { status: 'answering' }>;

/** Registra a resposta da pergunta atual e passa para `feedback`. */
function respond(
  state: AnsweringState,
  correct: boolean,
  response: AnswerResponse,
  review?: QuizCountry[],
): RoundState {
  const question = state.questions[state.index];
  const record: AnswerRecord = {
    question,
    correct,
    response,
    review: review ?? (correct ? [] : [question.answer]),
  };
  return { ...state, status: 'feedback', answers: [...state.answers, record] };
}

/** Seleciona um item de "Ligar os pares" ou, com um de cada coluna, avalia o par. */
function pick(state: AnsweringState, side: PairSide, code: string): RoundState {
  const question = state.questions[state.index];
  if (question.type !== 'match-pairs') return state;
  const { selected, matched, attempts } = state.pairs;
  const byCode = new Map(question.flags.map((c) => [c.code, c]));
  if (!byCode.has(code) || matched.includes(code)) return state;

  if (!selected || selected.side === side) {
    const undo = selected?.code === code;
    return {
      ...state,
      pairs: {
        matched,
        attempts,
        selected: undo ? undefined : { side, code },
        showLastError: false,
      },
    };
  }

  if (selected.code !== code) {
    const attempt =
      side === 'name'
        ? { flagCode: selected.code, nameCode: code }
        : { flagCode: code, nameCode: selected.code };
    return {
      ...state,
      pairs: { matched, attempts: [...attempts, attempt], showLastError: true },
    };
  }

  const next: AnsweringState = {
    ...state,
    pairs: { matched: [...matched, code], attempts, showLastError: false },
  };
  if (next.pairs.matched.length < question.flags.length) return next;
  const review = attempts
    .flatMap((a) => [byCode.get(a.flagCode), byCode.get(a.nameCode)])
    .filter((c) => c !== undefined);
  return respond(next, attempts.length === 0, { mistakes: attempts.length }, review);
}

/**
 * Avalia o nome escrito. Um nome errado só encerra a pergunta na última tentativa; vazio ou já
 * tentado, com qualquer grafia, não gasta nenhuma.
 */
function submitText(state: AnsweringState, input: string): RoundState {
  const question = state.questions[state.index];
  const text = input.trim();
  if (question.type !== 'type-name' || text === '') return state;
  if (isAcceptedName(question.answer, text)) return respond(state, true, { text });

  const typed = normalizeName(text);
  if (state.misses.some((miss) => normalizeName(miss) === typed)) return state;
  const next = { ...state, misses: [...state.misses, text] };
  return attemptsLeft(next) > 0 ? next : respond(next, false, { text });
}

/**
 * Máquina de estados da rodada: `answering` → `feedback` → (`answering` | `finished`).
 * `restart` começa uma rodada nova a partir de qualquer estado, e `finish` a encerra antes do fim. Ações fora do estado
 * esperado, ou que não combinam com o tipo da pergunta, retornam o mesmo estado.
 */
export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  if (action.type === 'restart') {
    return {
      status: 'answering',
      questions: action.questions,
      index: 0,
      answers: [],
      pairs: emptyPairs,
      maxAttempts: action.maxAttempts,
      misses: [],
    };
  }

  if (action.type === 'continue') {
    if (state.status !== 'feedback') return state;
    const next = state.index + 1;
    const questions = action.more ? [...state.questions, ...action.more] : state.questions;
    if (next >= questions.length) {
      return { status: 'finished', questions, answers: state.answers };
    }
    return { ...state, status: 'answering', questions, index: next, pairs: emptyPairs, misses: [] };
  }

  if (action.type === 'finish') {
    if (state.status !== 'answering' && state.status !== 'feedback') return state;
    const { questions, answers } = state;
    if (answers.length === 0) return state;
    // A pergunta sem resposta fica de fora: o total do resultado é o de respondidas.
    return { status: 'finished', questions: questions.slice(0, answers.length), answers };
  }

  if (state.status !== 'answering') return state;
  const question = state.questions[state.index];

  switch (action.type) {
    case 'select':
      if (question.type !== 'flag-to-name' && question.type !== 'name-to-flag') return state;
      if (!question.options.some((o) => o.code === action.code)) return state;
      return respond(state, action.code === question.answer.code, { selectedCode: action.code });

    case 'submit-text':
      return submitText(state, action.text);

    case 'give-up':
      return question.type === 'type-name' ? respond(state, false, { text: '' }) : state;

    case 'pick':
      return pick(state, action.side, action.code);
  }
}

/**
 * Ação do atalho numérico na pergunta: 1–4 escolhem uma opção; em "Ligar os pares", 1–4 são
 * as bandeiras e 5–8, os nomes. Nada se a tecla não servir.
 */
export function shortcutAction(question: Question, key: string): AnswerAction | undefined {
  if (!/^[1-9]$/.test(key)) return undefined;
  const position = Number(key) - 1;
  if (question.type === 'type-name') return undefined;
  if (question.type === 'match-pairs') {
    const { flags, names } = question;
    const side = position < flags.length ? 'flag' : 'name';
    const country = [...flags, ...names][position];
    return country && { type: 'pick', side, code: country.code };
  }
  const option = question.options[position];
  return option && { type: 'select', code: option.code };
}

export function currentQuestion(state: RoundState): Question | undefined {
  return state.status === 'answering' || state.status === 'feedback'
    ? state.questions[state.index]
    : undefined;
}

/** Resposta da pergunta atual, quando já respondida. */
export function currentAnswer(state: RoundState): AnswerRecord | undefined {
  return state.status === 'feedback' ? state.answers[state.index] : undefined;
}

/** Quantas tentativas restam na pergunta atual, se ela for "Escrever o nome". */
export function attemptsLeft(state: RoundState): number {
  return state.status === 'answering' || state.status === 'feedback'
    ? state.maxAttempts - state.misses.length
    : 0;
}

export function answeredCount(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.answers.length;
}

export function correctCount(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.answers.filter((a) => a.correct).length;
}

/** Países para revisar, uma vez cada, na ordem em que apareceram. */
export function wrongAnswers(state: RoundState): QuizCountry[] {
  if (state.status === 'loading') return [];
  const review = state.answers.flatMap((a) => a.review);
  return [...new Map(review.map((c) => [c.code, c])).values()];
}

export function totalQuestions(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.questions.length;
}
