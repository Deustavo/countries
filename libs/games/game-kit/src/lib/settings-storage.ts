import type { Region } from '@countries/countries';
import { DEFAULT_SETTINGS, DIFFICULTIES, type Difficulty, type GameSettings } from './difficulty';
import {
  DEFAULT_POOL_CONFIG,
  MAX_ATTEMPTS_OPTIONS,
  type PoolConfig,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  type RoundSizeOption,
} from './pool';

export type ConfigStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Como um jogo guarda a configuração; `Own` são os campos que só ele tem. */
export type SettingsFormat<Own extends object> = {
  /** Chave no `localStorage`; valor: JSON `{ version, difficulty, custom }`. */
  key: string;
  version: number;
  /** Versões anteriores à dificuldade, com os campos da configuração na raiz. */
  flatVersions?: readonly number[];
  /** Lê os campos próprios do jogo; o que for inválido ou faltar vira o padrão daquele campo. */
  parseOwn: (data: Record<string, unknown>) => Own;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseRegions(value: unknown): Region[] {
  if (!Array.isArray(value)) return [...DEFAULT_POOL_CONFIG.regions];
  const regions = REGIONS.filter((r) => value.includes(r));
  // Sem continente a rodada não começa; um valor assim não deveria ter sido guardado.
  return regions.length > 0 ? regions : [...DEFAULT_POOL_CONFIG.regions];
}

function parseSize(value: unknown): RoundSizeOption {
  // "Todas" deixou de existir, e "Infinita" ocupou o lugar dela.
  if (value === 'all') return 'endless';
  return ROUND_SIZE_OPTIONS.find((s) => s === value) ?? DEFAULT_POOL_CONFIG.size;
}

function parseExcluded(value: unknown, knownCodes: ReadonlySet<string>): string[] {
  if (!Array.isArray(value)) return [];
  const codes = value.filter((c): c is string => typeof c === 'string' && knownCodes.has(c));
  return [...new Set(codes)];
}

/** Valida cada campo isoladamente: o que for inválido vira o padrão daquele campo. */
function parsePoolConfig(
  data: Record<string, unknown>,
  knownCodes: ReadonlySet<string>,
): PoolConfig {
  return {
    regions: parseRegions(data.regions),
    sovereignOnly:
      typeof data.sovereignOnly === 'boolean'
        ? data.sovereignOnly
        : DEFAULT_POOL_CONFIG.sovereignOnly,
    excluded: parseExcluded(data.excluded, knownCodes),
    size: parseSize(data.size),
    maxAttempts:
      MAX_ATTEMPTS_OPTIONS.find((n) => n === data.maxAttempts) ?? DEFAULT_POOL_CONFIG.maxAttempts,
  };
}

/** `window.localStorage`, ou nada se o navegador o bloquear (acessar pode lançar). */
export function browserStorage(): ConfigStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Leitura e gravação da configuração de um jogo. Nada aqui lança. */
export function createSettingsStorage<Own extends object>({
  key,
  version,
  flatVersions = [],
  parseOwn,
}: SettingsFormat<Own>) {
  type Settings = GameSettings<PoolConfig & Own>;

  /**
   * Lê o que está guardado. Versões anteriores à dificuldade viram "Customizado". JSON corrompido ou
   * versão desconhecida → nível padrão.
   */
  function parseStoredSettings(raw: string | null, knownCodes: ReadonlySet<string>): Settings {
    if (raw === null) return DEFAULT_SETTINGS;
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      return DEFAULT_SETTINGS;
    }
    if (!isRecord(data)) return DEFAULT_SETTINGS;
    const parseConfig = (fields: Record<string, unknown>) => ({
      ...parsePoolConfig(fields, knownCodes),
      ...parseOwn(fields),
    });
    const storedVersion = data.version;
    if (flatVersions.some((v) => v === storedVersion))
      return { difficulty: 'custom', custom: parseConfig(data) };
    if (storedVersion !== version) return DEFAULT_SETTINGS;

    const custom = isRecord(data.custom) ? parseConfig(data.custom) : null;
    const stored = data.difficulty;
    const difficulty = DIFFICULTIES.find((d) => d === stored) ?? 'custom';
    // "Customizado" precisa dos ajustes; sem eles, vale o nível padrão.
    if (difficulty === 'custom' && !custom) return DEFAULT_SETTINGS;
    return { difficulty, custom };
  }

  /** Lê do armazenamento (bloqueado ou indisponível → padrão). */
  function loadSettings(
    storage: ConfigStorage | undefined,
    knownCodes: ReadonlySet<string>,
  ): Settings {
    try {
      return parseStoredSettings(storage?.getItem(key) ?? null, knownCodes);
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  /** Só a dificuldade guardada, para quem não tem o catálogo (a página inicial). */
  function loadDifficulty(storage: ConfigStorage | undefined): Difficulty {
    return loadSettings(storage, new Set()).difficulty;
  }

  /** Grava no armazenamento (cota, modo privado ou bloqueio são ignorados). */
  function saveSettings(storage: ConfigStorage | undefined, settings: Settings): void {
    try {
      storage?.setItem(key, JSON.stringify({ version, ...settings }));
    } catch {
      // Sem armazenamento, a rodada continua; só não lembra a escolha.
    }
  }

  return { parseStoredSettings, loadSettings, loadDifficulty, saveSettings };
}
