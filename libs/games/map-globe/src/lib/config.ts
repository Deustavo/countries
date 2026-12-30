import {
  createLevels,
  createSettingsStorage,
  DEFAULT_POOL_CONFIG,
  type GameSettings,
  MIN_POOL_SIZE,
  type PoolConfig,
  type PoolCountry,
} from '@countries/game-kit/settings';

/** O que a pergunta mostra, na ordem da configuração. */
export const PROMPTS = ['both', 'flag', 'name'] as const;
export type Prompt = (typeof PROMPTS)[number];

export const PROMPT_LABELS: Record<Prompt, string> = {
  both: 'Bandeira e nome',
  flag: 'Só a bandeira',
  name: 'Só o nome',
};

export type MapConfig = PoolConfig & { prompt: Prompt };
export type MapSettings = GameSettings<MapConfig>;

/** Base dos níveis e padrão de cada campo guardado que for inválido. */
export const DEFAULT_CONFIG: MapConfig = { ...DEFAULT_POOL_CONFIG, prompt: 'both' };

export const { levelConfig, activeConfig, selectDifficulty } = createLevels(DEFAULT_CONFIG);

export function parsePrompt(value: unknown): Prompt {
  return PROMPTS.find((p) => p === value) ?? DEFAULT_CONFIG.prompt;
}

/** Chave no `localStorage`; valor: JSON `{ version: 1, difficulty, custom }`. */
export const CONFIG_STORAGE_KEY = 'countries:map-globe:config';

export const { parseStoredSettings, loadSettings, loadDifficulty, saveSettings } =
  createSettingsStorage({
    key: CONFIG_STORAGE_KEY,
    version: 1,
    parseOwn: (data) => ({ prompt: parsePrompt(data.prompt) }),
  });

/** Entradas do catálogo que existem no globo: ele mostra o Reino Unido inteiro, sem as 4 nações. */
export function globeCatalog<T extends PoolCountry>(catalog: readonly T[]): T[] {
  return catalog.filter((c) => !c.code.startsWith('GB-'));
}

/** Se há países suficientes para a rodada. */
export function canStart(poolSize: number): boolean {
  return poolSize >= MIN_POOL_SIZE;
}
