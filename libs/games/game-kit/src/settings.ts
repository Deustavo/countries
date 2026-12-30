/**
 * Entrada leve `@countries/game-kit/settings`: só lógica, sem telas nem o catálogo de países, para a
 * página inicial não carregar nada disso. Não importe daqui nada que use React ou `getCountries`.
 */
export {
  attemptLimit,
  DEFAULT_POOL_CONFIG,
  effectiveRoundSize,
  filterCandidates,
  MAX_ATTEMPTS_OPTIONS,
  MIN_POOL_SIZE,
  regionCounts,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  selectPool,
} from './lib/pool';
export type { MaxAttemptsOption, PoolConfig, PoolCountry, RoundSizeOption } from './lib/pool';
export {
  createLevels,
  customize,
  DEFAULT_SETTINGS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  EASY_CODES,
  MEDIUM_EXTRA_CODES,
} from './lib/difficulty';
export type { Difficulty, DifficultyLevel, GameSettings } from './lib/difficulty';
export { browserStorage, createSettingsStorage } from './lib/settings-storage';
export type { ConfigStorage, SettingsFormat } from './lib/settings-storage';
export { drawUnrepeated, MAX_REPEAT_DISTANCE } from './lib/draw';
export { sample, seededRng, shuffle } from './lib/rng';
export type { Rng } from './lib/rng';
