import type { AreaState } from './colors';

/** País perguntado. */
export type Target = { code: string; name: string };
/** Área escolhida no globo. O nome vem do mapa, que tem territórios fora do catálogo. */
export type Pick = { code: string; name: string };

export type AnswerRecord = {
  country: Target;
  correct: boolean;
  /** Países errados confirmados nesta pergunta, na ordem. */
  misses: Pick[];
  /** Se a pergunta acabou com "Não sei". */
  gaveUp: boolean;
};

type OpenRound = {
  questions: Target[];
  index: number;
  answers: AnswerRecord[];
  /** `Infinity` se não há limite. */
  maxAttempts: number;
  misses: Pick[];
};

export type RoundState =
  | { status: 'loading' }
  | (OpenRound & {
      status: 'answering';
      /** País destacado, à espera de confirmação, e o instante do toque que o selecionou. */
      selected?: Pick & { time: number };
    })
  | (OpenRound & { status: 'feedback' })
  | { status: 'finished'; answers: AnswerRecord[] };

export type RoundAction =
  | { type: 'restart'; questions: Target[]; maxAttempts: number }
  /** Toque num país; `time` em ms, de qualquer origem fixa. */
  | { type: 'tap'; area: Pick; time: number }
  | { type: 'confirm' }
  | { type: 'give-up' }
  /** `more` entra no fim da rodada: é assim que a infinita não acaba. */
  | { type: 'continue'; more?: Target[] }
  | { type: 'finish' };

/** Antes disso (ms), um novo toque no país selecionado é um toque duplo, e não a confirmação. */
export const CONFIRM_DELAY = 500;

export const initialRoundState: RoundState = { status: 'loading' };

type Answering = Extract<RoundState, { status: 'answering' }>;

function respond(state: Answering, record: Omit<AnswerRecord, 'country'>): RoundState {
  const { questions, index, answers, maxAttempts } = state;
  return {
    status: 'feedback',
    questions,
    index,
    maxAttempts,
    misses: record.misses,
    answers: [...answers, { country: questions[index], ...record }],
  };
}

function evaluate(state: Answering): RoundState {
  const { selected, questions, index, misses, maxAttempts } = state;
  if (!selected) return state;
  if (selected.code === questions[index].code)
    return respond(state, { correct: true, misses, gaveUp: false });
  const wrong = [...misses, { code: selected.code, name: selected.name }];
  if (wrong.length >= maxAttempts)
    return respond(state, { correct: false, misses: wrong, gaveUp: false });
  return { ...state, misses: wrong, selected: undefined };
}

/** Uma ação que não vale no estado atual devolve o mesmo objeto. */
export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  if (action.type === 'restart') {
    const { questions, maxAttempts } = action;
    return { status: 'answering', questions, maxAttempts, index: 0, answers: [], misses: [] };
  }
  if (state.status !== 'answering' && state.status !== 'feedback') return state;

  switch (action.type) {
    case 'tap': {
      if (state.status !== 'answering') return state;
      const { area, time } = action;
      if (state.misses.some((m) => m.code === area.code)) return state;
      if (state.selected?.code === area.code)
        return time - state.selected.time >= CONFIRM_DELAY ? evaluate(state) : state;
      return { ...state, selected: { ...area, time } };
    }
    case 'confirm':
      return state.status === 'answering' ? evaluate(state) : state;
    case 'give-up':
      return state.status === 'answering'
        ? respond(state, { correct: false, misses: state.misses, gaveUp: true })
        : state;
    case 'continue': {
      if (state.status !== 'feedback') return state;
      const { answers, maxAttempts } = state;
      const questions = action.more ? [...state.questions, ...action.more] : state.questions;
      const index = state.index + 1;
      if (index >= questions.length) return { status: 'finished', answers };
      return { status: 'answering', questions, index, answers, maxAttempts, misses: [] };
    }
    case 'finish':
      return state.answers.length > 0 ? { status: 'finished', answers: state.answers } : state;
  }
}

export function correctCount(answers: readonly AnswerRecord[]): number {
  return answers.filter((a) => a.correct).length;
}

/** Países para revisar, sem repetir: na rodada infinita, dá para errar o mesmo mais de uma vez. */
export function wrongCountries(answers: readonly AnswerRecord[]): Target[] {
  return [
    ...new Map(answers.filter((a) => !a.correct).map((a) => [a.country.code, a.country])).values(),
  ];
}

/** Como pintar o globo. */
export function areaStates(state: RoundState): Map<string, AreaState> {
  const states = new Map<string, AreaState>();
  if (state.status !== 'answering' && state.status !== 'feedback') return states;
  for (const { code } of state.misses) states.set(code, 'wrong');
  if (state.status === 'feedback') states.set(state.questions[state.index].code, 'correct');
  else if (state.selected) states.set(state.selected.code, 'selected');
  return states;
}
