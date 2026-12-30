import { isMainName } from './answer-text';
import type { AnswerRecord } from './round-state';

/** Texto do feedback abaixo do título; nada quando o acerto não precisa de explicação. */
export function feedbackMessage({ question, correct, response }: AnswerRecord): string | undefined {
  if ('mistakes' in response) {
    const { mistakes } = response;
    if (mistakes === 0) return undefined;
    return `Você errou ${mistakes} ${mistakes === 1 ? 'ligação' : 'ligações'}`;
  }
  if ('text' in response && correct) {
    return isMainName(question.answer, response.text)
      ? undefined
      : `No jogo: ${question.answer.name}`;
  }
  if (correct) return undefined;
  if (question.type === 'name-to-flag' && 'selectedCode' in response) {
    const chosen = question.options.find((o) => o.code === response.selectedCode);
    return `Você escolheu: ${chosen?.name}`;
  }
  return `Resposta correta: ${question.answer.name}`;
}
