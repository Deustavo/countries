import type { Region } from '@countries/countries';
import {
  DEFAULT_CONFIG,
  MAX_ATTEMPTS_OPTIONS,
  type QuizConfig,
  REGIONS,
  ROUND_SIZE_OPTIONS,
  type RoundSizeOption,
} from './config';
import { DEFAULT_SETTINGS, DIFFICULTIES, type Difficulty, type QuizSettings } from './difficulty';
import { QUESTION_TYPES, type QuestionType } from './round';

/**
 * Chave no `localStorage`; valor: JSON `{ version: 4, difficulty, custom }`, com `custom` nulo ou
 * `{ questionTypes, regions, sovereignOnly, excluded, size, maxAttempts }`.
 */
export const CONFIG_STORAGE_KEY = 'countries:flag-quiz:config';
const STORAGE_VERSION = 4;
/**
 * Antes dos níveis de dificuldade, os campos da configuração ficavam na raiz. Estas versões só têm
 * campos a menos, que ficam com o padrão: a 2 não tem `maxAttempts`, e a 1 também não tem
 * `questionTypes`.
 */
const FLAT_VERSIONS: readonly unknown[] = [1, 2, 3];

export type ConfigStorage = Pick<Storage, 'getItem' | 'setItem'>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseQuestionTypes(value: unknown): QuestionType[] {
  const types = Array.isArray(value) ? QUESTION_TYPES.filter((t) => value.includes(t)) : [];
  return types.length > 0 ? types : [...DEFAULT_CONFIG.questionTypes];
}

function parseRegions(value: unknown): Region[] {
  if (!Array.isArray(value)) return [...DEFAULT_CONFIG.regions];
  const regions = REGIONS.filter((r) => value.includes(r));
  // Sem continente a rodada não começa; um valor assim não deveria ter sido guardado.
  return regions.length > 0 ? regions : [...DEFAULT_CONFIG.regions];
}

function parseSize(value: unknown): RoundSizeOption {
  // "Todas" deixou de existir, e "Infinita" ocupou o lugar dela.
  if (value === 'all') return 'endless';
  return ROUND_SIZE_OPTIONS.find((s) => s === value) ?? DEFAULT_CONFIG.size;
}

function parseExcluded(value: unknown, knownCodes: ReadonlySet<string>): string[] {
  if (!Array.isArray(value)) return [...DEFAULT_CONFIG.excluded];
  const codes = value.filter((c): c is string => typeof c === 'string' && knownCodes.has(c));
  return [...new Set(codes)];
}

/** Valida cada campo isoladamente: o que for inválido vira o padrão daquele campo. */
function parseConfig(data: Record<string, unknown>, knownCodes: ReadonlySet<string>): QuizConfig {
  return {
    questionTypes: parseQuestionTypes(data.questionTypes),
    regions: parseRegions(data.regions),
    sovereignOnly:
      typeof data.sovereignOnly === 'boolean' ? data.sovereignOnly : DEFAULT_CONFIG.sovereignOnly,
    excluded: parseExcluded(data.excluded, knownCodes),
    size: parseSize(data.size),
    maxAttempts:
      MAX_ATTEMPTS_OPTIONS.find((n) => n === data.maxAttempts) ?? DEFAULT_CONFIG.maxAttempts,
  };
}

/**
 * Lê o que está guardado. Versões anteriores à dificuldade viram "Customizado". JSON corrompido ou
 * versão desconhecida → nível padrão.
 */
export function parseStoredSettings(
  raw: string | null,
  knownCodes: ReadonlySet<string>,
): QuizSettings {
  if (raw === null) return DEFAULT_SETTINGS;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return DEFAULT_SETTINGS;
  }
  if (!isRecord(data)) return DEFAULT_SETTINGS;
  if (FLAT_VERSIONS.includes(data.version))
    return { difficulty: 'custom', custom: parseConfig(data, knownCodes) };
  if (data.version !== STORAGE_VERSION) return DEFAULT_SETTINGS;

  const custom = isRecord(data.custom) ? parseConfig(data.custom, knownCodes) : null;
  const stored = data.difficulty;
  const difficulty = DIFFICULTIES.find((d) => d === stored) ?? 'custom';
  // "Customizado" precisa dos ajustes; sem eles, vale o nível padrão.
  if (difficulty === 'custom' && !custom) return DEFAULT_SETTINGS;
  return { difficulty, custom };
}

/** `window.localStorage`, ou nada se o navegador o bloquear (acessar pode lançar). */
export function browserStorage(): ConfigStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Lê do armazenamento; nunca lança (armazenamento bloqueado ou indisponível → padrão). */
export function loadSettings(
  storage: ConfigStorage | undefined,
  knownCodes: ReadonlySet<string>,
): QuizSettings {
  try {
    return parseStoredSettings(storage?.getItem(CONFIG_STORAGE_KEY) ?? null, knownCodes);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Só a dificuldade guardada, para quem não tem o catálogo (a página inicial). */
export function loadDifficulty(storage: ConfigStorage | undefined): Difficulty {
  return loadSettings(storage, new Set()).difficulty;
}

/** Grava no armazenamento; nunca lança (cota, modo privado ou bloqueio são ignorados). */
export function saveSettings(storage: ConfigStorage | undefined, settings: QuizSettings): void {
  try {
    storage?.setItem(CONFIG_STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, ...settings }));
  } catch {
    // Sem armazenamento, a rodada continua; só não lembra a escolha.
  }
}
