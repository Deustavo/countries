import type { Country } from '@countries/countries';
import { type Rng, sample, shuffle } from './rng';

/** O mínimo do catálogo que o jogo precisa. */
export type QuizCountry = Pick<Country, 'code' | 'name' | 'region' | 'sovereign'>;

export type Question = {
  answer: QuizCountry;
  /** 4 opções distintas em ordem aleatória, exatamente uma é `answer`. */
  options: QuizCountry[];
};

export const ROUND_SIZE = 10;
export const OPTIONS_PER_QUESTION = 4;
/** Quantos distratores, no máximo, vêm da mesma região da resposta. */
export const SAME_REGION_DISTRACTORS = 2;

/**
 * Sorteia uma rodada: `size` respostas distintas do catálogo, cada uma com
 * distratores (até 2 da mesma região, o resto do catálogo geral), embaralhados.
 */
export function createRound(
  catalog: readonly QuizCountry[],
  rng: Rng,
  size: number = ROUND_SIZE,
): Question[] {
  if (catalog.length < Math.max(size, OPTIONS_PER_QUESTION)) {
    throw new Error(`Catálogo pequeno demais: ${catalog.length} entradas para ${size} perguntas`);
  }

  return sample(catalog, size, rng).map((answer) => {
    const others = catalog.filter((c) => c.code !== answer.code);
    const sameRegion = sample(
      others.filter((c) => c.region === answer.region),
      SAME_REGION_DISTRACTORS,
      rng,
    );
    const picked = new Set(sameRegion.map((c) => c.code));
    const rest = sample(
      others.filter((c) => !picked.has(c.code)),
      OPTIONS_PER_QUESTION - 1 - sameRegion.length,
      rng,
    );
    return { answer, options: shuffle([answer, ...sameRegion, ...rest], rng) };
  });
}
