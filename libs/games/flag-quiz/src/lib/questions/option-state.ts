import type { OptionButtonState } from '@countries/ui';
import type { QuizCountry } from '../round';
import type { AnswerRecord } from '../round-state';

/** Estado de uma opção nas perguntas de escolher. */
export function optionState(option: QuizCountry, answer?: AnswerRecord): OptionButtonState {
  if (!answer) return 'idle';
  if ('selectedCode' in answer.response && option.code === answer.response.selectedCode)
    return answer.correct ? 'selected-correct' : 'selected-wrong';
  if (option.code === answer.question.answer.code) return 'reveal-correct';
  return 'disabled';
}
