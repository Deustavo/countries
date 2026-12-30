import type { Region } from '@countries/countries';
import { OPTIONS_PER_QUESTION, type QuizCountry } from './round';

export type RoundSizeOption = 5 | 10 | 20 | 'all';

/** Configuração de uma rodada: de onde vêm as bandeiras e quantas perguntas. */
export type QuizConfig = {
  /** Continentes marcados. */
  regions: Region[];
  /** Deixa de fora os territórios não soberanos. */
  sovereignOnly: boolean;
  /** Códigos excluídos individualmente; independem dos filtros acima. */
  excluded: string[];
  size: RoundSizeOption;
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

export const ROUND_SIZE_OPTIONS: readonly RoundSizeOption[] = [5, 10, 20, 'all'];

export const DEFAULT_CONFIG: QuizConfig = {
  regions: [...REGIONS],
  sovereignOnly: false,
  excluded: [],
  size: 10,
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

/** Número de perguntas da rodada: o tamanho escolhido, limitado ao conjunto; `'all'` usa o conjunto inteiro. */
export function effectiveRoundSize(config: QuizConfig, poolSize: number): number {
  return config.size === 'all' ? poolSize : Math.min(config.size, poolSize);
}

export function canStart(poolSize: number): boolean {
  return poolSize >= MIN_POOL_SIZE;
}

/** Quantas bandeiras cada continente traz, considerando o filtro de soberania. */
export function regionCounts(
  catalog: readonly QuizCountry[],
  config: QuizConfig,
): Record<Region, number> {
  const counts = Object.fromEntries(REGIONS.map((r) => [r, 0])) as Record<Region, number>;
  for (const c of catalog) if (passesSovereignty(c, config)) counts[c.region]++;
  return counts;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
}

/** Busca por nome que ignora maiúsculas e acentos ("sao" encontra "São Tomé e Príncipe"). */
export function matchesSearch(name: string, query: string): boolean {
  return normalize(name).includes(normalize(query.trim()));
}
