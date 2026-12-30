import { createSettingsStorage } from '@countries/game-kit/settings';
import { DEFAULT_CONFIG } from './config';
import { QUESTION_TYPES, type QuestionType } from './round';

/**
 * Chave no `localStorage`; valor: JSON `{ version: 4, difficulty, custom }`, com `custom` nulo ou
 * `{ questionTypes, regions, sovereignOnly, excluded, size, maxAttempts }`.
 */
export const CONFIG_STORAGE_KEY = 'countries:flag-quiz:config';

function parseQuestionTypes(value: unknown): QuestionType[] {
  const types = Array.isArray(value) ? QUESTION_TYPES.filter((t) => value.includes(t)) : [];
  return types.length > 0 ? types : [...DEFAULT_CONFIG.questionTypes];
}

export const { parseStoredSettings, loadSettings, loadDifficulty, saveSettings } =
  createSettingsStorage({
    key: CONFIG_STORAGE_KEY,
    version: 4,
    // Só têm campos a menos: a 2 não tem `maxAttempts`, e a 1 também não tem `questionTypes`.
    flatVersions: [1, 2, 3],
    parseOwn: (data) => ({ questionTypes: parseQuestionTypes(data.questionTypes) }),
  });
