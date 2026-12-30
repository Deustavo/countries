import type { Region } from '@countries/countries';
import { OPTIONS_PER_QUESTION, QUESTION_TYPES, type QuestionType, type QuizCountry } from './round';

export type RoundSizeOption = 5 | 10 | 20 | 'endless';
export type MaxAttemptsOption = 1 | 2 | 3 | 'unlimited';

/** Configuração de uma rodada: tipos de pergunta, de onde vêm as bandeiras e quantas perguntas. */
export type QuizConfig = {
  /** Tipos de pergunta marcados. */
  questionTypes: QuestionType[];
  /** Continentes marcados. */
  regions: Region[];
  /** Deixa de fora os territórios não soberanos. */
  sovereignOnly: boolean;
  /** Códigos excluídos individualmente; independem dos filtros acima. */
  excluded: string[];
  size: RoundSizeOption;
  /** Quantos nomes cada pergunta "Escrever o nome" aceita antes de contar como erro. */
  maxAttempts: MaxAttemptsOption;
};

/** Nomes dos tipos de pergunta na interface. */
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  'flag-to-name': 'Escolher o país',
  'name-to-flag': 'Escolher a bandeira',
  'type-name': 'Escrever o nome',
  'match-pairs': 'Ligar os pares',
};

/** Continentes na ordem fixa de exibição. */
export const REGIONS: readonly Region[] = [
  'África',
  'Américas',
  'Ásia',
  'Europa',
  'Oceania',
  'Antártida',
];

export const ROUND_SIZE_OPTIONS: readonly RoundSizeOption[] = [5, 10, 20, 'endless'];

export const MAX_ATTEMPTS_OPTIONS: readonly MaxAttemptsOption[] = [1, 2, 3, 'unlimited'];

/**
 * Base dos níveis de dificuldade e padrão de cada campo guardado que for inválido. A primeira visita
 * não usa esta configuração, e sim a do nível fácil (`DEFAULT_SETTINGS`, em `difficulty.ts`).
 */
export const DEFAULT_CONFIG: QuizConfig = {
  questionTypes: [...QUESTION_TYPES],
  regions: [...REGIONS],
  sovereignOnly: false,
  excluded: [],
  size: 10,
  maxAttempts: 3,
};

/** Menor conjunto com que a rodada pode começar: uma pergunta precisa de 4 opções distintas. */
export const MIN_POOL_SIZE = OPTIONS_PER_QUESTION;

function passesSovereignty(country: QuizCountry, config: QuizConfig): boolean {
  return !config.sovereignOnly || country.sovereign;
}

/** Bandeiras que passam nos filtros de continente e soberania (sem as exclusões): o que a lista mostra. */
export function filterCandidates<T extends QuizCountry>(
  catalog: readonly T[],
  config: QuizConfig,
): T[] {
  const regions = new Set(config.regions);
  return catalog.filter((c) => regions.has(c.region) && passesSovereignty(c, config));
}

/** Conjunto de onde a rodada sorteia respostas e distratores: candidatos menos os excluídos. */
export function selectPool<T extends QuizCountry>(catalog: readonly T[], config: QuizConfig): T[] {
  const excluded = new Set(config.excluded);
  return filterCandidates(catalog, config).filter((c) => !excluded.has(c.code));
}

/** Número de perguntas da rodada: o tamanho escolhido, limitado ao conjunto, ou `Infinity` na infinita. */
export function effectiveRoundSize(config: QuizConfig, poolSize: number): number {
  return config.size === 'endless' ? Infinity : Math.min(config.size, poolSize);
}

/** O que impede a rodada de começar, se algo impede: faltam bandeiras (vem antes) ou tipos de pergunta. */
export function startBlocker(config: QuizConfig, poolSize: number): 'pool' | 'types' | undefined {
  if (poolSize < MIN_POOL_SIZE) return 'pool';
  return config.questionTypes.length === 0 ? 'types' : undefined;
}

/** Quantas bandeiras cada continente traz, marcado ou não, sem os não soberanos (se filtrados) e os excluídos. */
export function regionCounts(
  catalog: readonly QuizCountry[],
  config: QuizConfig,
): Record<Region, number> {
  const counts = Object.fromEntries(REGIONS.map((r) => [r, 0])) as Record<Region, number>;
  const excluded = new Set(config.excluded);
  for (const c of catalog)
    if (passesSovereignty(c, config) && !excluded.has(c.code)) counts[c.region]++;
  return counts;
}
