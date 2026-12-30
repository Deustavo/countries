import type { Question, QuizCountry } from './round';

export type AnswerRecord = {
  question: Question;
  selectedCode: string;
  correct: boolean;
};

export type RoundState =
  /** Antes do primeiro sorteio (no servidor e antes de montar no cliente). */
  | { status: 'loading' }
  | { status: 'answering'; questions: Question[]; index: number; answers: AnswerRecord[] }
  | { status: 'feedback'; questions: Question[]; index: number; answers: AnswerRecord[] }
  | { status: 'finished'; questions: Question[]; answers: AnswerRecord[] };

export type RoundAction =
  | { type: 'select'; code: string }
  | { type: 'continue' }
  | { type: 'restart'; questions: Question[] };

export const initialRoundState: RoundState = { status: 'loading' };

/**
 * Máquina de estados da rodada: `answering` → `feedback` → (`answering` | `finished`).
 * `restart` começa uma rodada nova a partir de qualquer estado. Ações fora do
 * estado esperado são ignoradas (retornam o mesmo estado).
 */
export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  switch (action.type) {
    case 'restart':
      return { status: 'answering', questions: action.questions, index: 0, answers: [] };

    case 'select': {
      if (state.status !== 'answering') return state;
      const question = state.questions[state.index];
      if (!question.options.some((o) => o.code === action.code)) return state;
      const record: AnswerRecord = {
        question,
        selectedCode: action.code,
        correct: action.code === question.answer.code,
      };
      return { ...state, status: 'feedback', answers: [...state.answers, record] };
    }

    case 'continue': {
      if (state.status !== 'feedback') return state;
      const next = state.index + 1;
      if (next >= state.questions.length) {
        return { status: 'finished', questions: state.questions, answers: state.answers };
      }
      return { ...state, status: 'answering', index: next };
    }
  }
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

export function answeredCount(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.answers.length;
}

export function correctCount(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.answers.filter((a) => a.correct).length;
}

export function wrongAnswers(state: RoundState): QuizCountry[] {
  return state.status === 'loading'
    ? []
    : state.answers.filter((a) => !a.correct).map((a) => a.question.answer);
}

export function totalQuestions(state: RoundState): number {
  return state.status === 'loading' ? 0 : state.questions.length;
}
