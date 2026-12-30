import type { Country, Region } from '@countries/countries';

/** O mínimo do catálogo para montar o conjunto de uma rodada. */
export type PoolCountry = Pick<Country, 'code' | 'name' | 'region' | 'sovereign'>;

export type RoundSizeOption = 5 | 10 | 20 | 'endless';
export type MaxAttemptsOption = 1 | 2 | 3 | 'unlimited';

/** A parte da configuração que todo jogo tem: de onde vêm os países, quantas perguntas e tentativas. */
export type PoolConfig = {
  /** Continentes marcados. */
  regions: Region[];
  /** Deixa de fora os territórios não soberanos. */
  sovereignOnly: boolean;
  /** Códigos excluídos individualmente; independem dos filtros acima. */
  excluded: string[];
  size: RoundSizeOption;
  /** Quantas respostas erradas uma pergunta aceita antes de contar como erro. */
  maxAttempts: MaxAttemptsOption;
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

/** Menor conjunto com que uma rodada pode começar, em todos os jogos. */
export const MIN_POOL_SIZE = 4;

/** Base da configuração padrão de cada jogo. */
export const DEFAULT_POOL_CONFIG: PoolConfig = {
  regions: [...REGIONS],
  sovereignOnly: false,
  excluded: [],
  size: 10,
  maxAttempts: 3,
};

function passesSovereignty(country: PoolCountry, config: PoolConfig): boolean {
  return !config.sovereignOnly || country.sovereign;
}

/** Países que passam nos filtros de continente e soberania (sem as exclusões): o que a lista mostra. */
export function filterCandidates<T extends PoolCountry>(
  catalog: readonly T[],
  config: PoolConfig,
): T[] {
  const regions = new Set(config.regions);
  return catalog.filter((c) => regions.has(c.region) && passesSovereignty(c, config));
}

/** Conjunto de onde a rodada sorteia: candidatos menos os excluídos. */
export function selectPool<T extends PoolCountry>(catalog: readonly T[], config: PoolConfig): T[] {
  const excluded = new Set(config.excluded);
  return filterCandidates(catalog, config).filter((c) => !excluded.has(c.code));
}

/** Número de perguntas da rodada: o tamanho escolhido, limitado ao conjunto, ou `Infinity` na infinita. */
export function effectiveRoundSize(config: PoolConfig, poolSize: number): number {
  return config.size === 'endless' ? Infinity : Math.min(config.size, poolSize);
}

/** Limite de tentativas em número: `Infinity` se não há limite. */
export function attemptLimit(config: PoolConfig): number {
  return config.maxAttempts === 'unlimited' ? Infinity : config.maxAttempts;
}

/** Quantos países cada continente traz, marcado ou não, sem os não soberanos (se filtrados) e os excluídos. */
export function regionCounts(
  catalog: readonly PoolCountry[],
  config: PoolConfig,
): Record<Region, number> {
  const counts = Object.fromEntries(REGIONS.map((r) => [r, 0])) as Record<Region, number>;
  const excluded = new Set(config.excluded);
  for (const c of catalog)
    if (passesSovereignty(c, config) && !excluded.has(c.code)) counts[c.region]++;
  return counts;
}
