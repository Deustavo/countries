import type { Region } from '@countries/countries';
import { DEFAULT_CONFIG, type QuizConfig, REGIONS, ROUND_SIZE_OPTIONS } from './config';

/** Chave no `localStorage`; valor: JSON `{ version: 1, regions, sovereignOnly, excluded, size }`. */
export const CONFIG_STORAGE_KEY = 'countries:flag-quiz:config';
const STORAGE_VERSION = 1;

export type ConfigStorage = Pick<Storage, 'getItem' | 'setItem'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseRegions(value: unknown): Region[] {
  if (!Array.isArray(value)) return [...DEFAULT_CONFIG.regions];
  const regions = REGIONS.filter((r) => value.includes(r));
  // Sem continente a rodada não começa; um valor assim não deveria ter sido guardado.
  return regions.length > 0 ? regions : [...DEFAULT_CONFIG.regions];
}

function parseExcluded(value: unknown, knownCodes: ReadonlySet<string>): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_CONFIG.excluded];
  const codes = value.filter((c): c is string => typeof c === 'string' && knownCodes.has(c));
  return [...new Set(codes)];
}

/**
 * Lê a configuração guardada. Cada campo é validado isoladamente: o que for inválido
 * vira o padrão daquele campo. JSON corrompido ou versão desconhecida → padrão inteiro.
 */
export function parseStoredConfig(raw: string | null, knownCodes: ReadonlySet<string>): QuizConfig {
  if (raw === null) return DEFAULT_CONFIG;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return DEFAULT_CONFIG;
  }
  if (!isRecord(data) || data.version !== STORAGE_VERSION) return DEFAULT_CONFIG;

  return {
    regions: parseRegions(data.regions),
    sovereignOnly:
      typeof data.sovereignOnly === 'boolean' ? data.sovereignOnly : DEFAULT_CONFIG.sovereignOnly,
    excluded: parseExcluded(data.excluded, knownCodes),
    size: ROUND_SIZE_OPTIONS.find((s) => s === data.size) ?? DEFAULT_CONFIG.size,
  };
}

/** Lê do armazenamento; nunca lança (armazenamento bloqueado ou indisponível → padrão). */
export function loadConfig(storage: ConfigStorage, knownCodes: ReadonlySet<string>): QuizConfig {
  try {
    return parseStoredConfig(storage.getItem(CONFIG_STORAGE_KEY), knownCodes);
  } catch {
    return DEFAULT_CONFIG;
  }
}

/** Grava no armazenamento; nunca lança (cota, modo privado ou bloqueio são ignorados). */
export function saveConfig(storage: ConfigStorage, config: QuizConfig): void {
  try {
    storage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, ...config }));
  } catch {
    // Sem armazenamento, a rodada continua; só não lembra a escolha.
  }
}
