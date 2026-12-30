import type { AnswerRecord, Pick } from './round-state';

/** Aviso depois de um país errado, com a pergunta ainda aberta; vazio se não houve nenhum. */
export function missMessage(misses: readonly Pick[], maxAttempts: number): string {
  const last = misses.at(-1);
  if (!last) return '';
  const left = maxAttempts - misses.length;
  const next =
    left === Infinity
      ? 'Tente de novo.'
      : left === 1
        ? 'Resta 1 tentativa.'
        : `Restam ${left} tentativas.`;
  return `Você escolheu: ${last.name}. ${next}`;
}

/** Texto do painel de feedback. */
export function feedbackMessage({ country, correct, misses, gaveUp }: AnswerRecord): string {
  if (correct) return `Você encontrou: ${country.name}.`;
  const answer = `O certo é: ${country.name}.`;
  const last = misses.at(-1);
  return gaveUp || !last ? answer : `Você escolheu: ${last.name}. ${answer}`;
}
