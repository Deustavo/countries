import { getCountries } from '@countries/countries';
import { type ConfigStorage, DEFAULT_SETTINGS, DIFFICULTIES } from '@countries/game-kit';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import {
  CONFIG_STORAGE_KEY,
  loadDifficulty,
  loadSettings,
  parseStoredSettings,
  saveSettings,
} from './config-storage';
import { type QuizSettings } from './difficulty';

const knownCodes = new Set(getCountries().map((c) => c.code));

function memoryStorage(): ConfigStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const stored = (custom: unknown) => JSON.stringify({ version: 4, difficulty: 'custom', custom });

/** Os ajustes guardados; falha se a leitura cair no nível padrão. */
function parseCustom(raw: string): QuizConfig {
  const { difficulty, custom } = parseStoredSettings(raw, knownCodes);
  expect(difficulty).toBe('custom');
  if (!custom) throw new Error('sem ajustes guardados');
  return custom;
}

const asia: QuizConfig = {
  questionTypes: ['match-pairs'],
  regions: ['Ásia'],
  sovereignOnly: true,
  excluded: ['JP'],
  size: 20,
  maxAttempts: 'unlimited',
};

describe('armazenamento da configuração', () => {
  it('ida e volta: a dificuldade e os ajustes voltam iguais', () => {
    for (const difficulty of DIFFICULTIES) {
      const storage = memoryStorage();
      const settings: QuizSettings = { difficulty, custom: asia };
      saveSettings(storage, settings);
      expect(JSON.parse(storage.data.get(CONFIG_STORAGE_KEY)!)).toEqual({
        version: 4,
        ...settings,
      });
      expect(loadSettings(storage, knownCodes)).toEqual(settings);
      expect(loadDifficulty(storage)).toBe(difficulty);
    }
  });

  it('um nível é guardado sem ajustes, e "Infinita" também volta', () => {
    const storage = memoryStorage();
    saveSettings(storage, { difficulty: 'hard', custom: null });
    expect(loadSettings(storage, knownCodes)).toEqual({ difficulty: 'hard', custom: null });
    saveSettings(storage, { difficulty: 'custom', custom: { ...asia, size: 'endless' } });
    expect(loadSettings(storage, knownCodes).custom?.size).toBe('endless');
  });

  it('dificuldade inválida: vale o que o usuário ajustou ou, sem ajustes, o nível padrão', () => {
    for (const difficulty of ['impossível', null, undefined, 1, 'custom']) {
      const raw = (custom: unknown) => JSON.stringify({ version: 4, difficulty, custom });
      expect(parseStoredSettings(raw(asia), knownCodes)).toEqual({
        difficulty: 'custom',
        custom: asia,
      });
      for (const custom of [null, undefined, 'x', []])
        expect(parseStoredSettings(raw(custom), knownCodes)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it('versão 3, sem dificuldade: vira customizado, sem mudar nada', () => {
    expect(parseCustom(JSON.stringify({ version: 3, ...asia }))).toEqual(asia);
  });

  it.each([1, 2, 3])('"Todas", na versão %i, vira "Infinita" sem perder o resto', (version) => {
    const { questionTypes, maxAttempts, ...rest } = asia;
    const added = [{}, { questionTypes }, { questionTypes, maxAttempts }][version - 1];
    const raw = JSON.stringify({ version, ...rest, ...added, size: 'all' });
    expect(parseCustom(raw)).toEqual({
      ...DEFAULT_CONFIG,
      ...rest,
      ...added,
      size: 'endless',
    });
  });

  it('sem nada guardado usa o padrão', () => {
    expect(parseStoredSettings(null, knownCodes)).toEqual(DEFAULT_SETTINGS);
  });

  it('JSON corrompido usa o padrão', () => {
    expect(parseStoredSettings('{regions:', knownCodes)).toEqual(DEFAULT_SETTINGS);
    expect(parseStoredSettings('"texto"', knownCodes)).toEqual(DEFAULT_SETTINGS);
    expect(parseStoredSettings('null', knownCodes)).toEqual(DEFAULT_SETTINGS);
  });

  it('versão desconhecida usa o nível padrão', () => {
    const raw = JSON.stringify({ ...asia, version: 5 });
    expect(parseStoredSettings(raw, knownCodes)).toEqual(DEFAULT_SETTINGS);
    expect(parseStoredSettings(JSON.stringify(asia), knownCodes)).toEqual(DEFAULT_SETTINGS);
  });

  it('versão 1, sem tipos de pergunta: mantém o resto e marca todos os tipos', () => {
    const { questionTypes: _, maxAttempts: __, ...old } = asia;
    const raw = JSON.stringify({ version: 1, ...old });
    expect(parseCustom(raw)).toEqual({
      ...asia,
      questionTypes: DEFAULT_CONFIG.questionTypes,
      maxAttempts: 3,
    });
  });

  it('versão 2, sem tentativas: mantém o resto e usa 3', () => {
    const { maxAttempts: _, ...old } = asia;
    const raw = JSON.stringify({ version: 2, ...old });
    expect(parseCustom(raw)).toEqual({ ...asia, maxAttempts: 3 });
  });

  it('tentativas ausentes ou inválidas viram 3, sem perder os outros campos', () => {
    for (const maxAttempts of [undefined, null, 0, 4, 5, 2.5, '3', 'all']) {
      const config = parseCustom(stored({ ...asia, maxAttempts }));
      expect(config, String(maxAttempts)).toEqual({ ...asia, maxAttempts: 3 });
    }
  });

  it('tentativas 1, 2, 3 e infinitas voltam como foram guardadas', () => {
    for (const maxAttempts of [1, 2, 3, 'unlimited']) {
      const config = parseCustom(stored({ ...asia, maxAttempts }));
      expect(config.maxAttempts).toBe(maxAttempts);
    }
  });

  it('tipos de pergunta: descarta os desconhecidos; sem nenhum válido, marca todos', () => {
    const types = (questionTypes: unknown) =>
      parseCustom(stored({ ...asia, questionTypes })).questionTypes;
    expect(types(['type-name', 'capital', 'flag-to-name'])).toEqual(['flag-to-name', 'type-name']);
    for (const invalid of [[], ['capital'], 'type-name', null]) {
      expect(types(invalid)).toEqual(DEFAULT_CONFIG.questionTypes);
    }
  });

  it('continente desconhecido é descartado e os demais ficam', () => {
    const config = parseCustom(stored({ ...asia, regions: ['Atlântida', 'Ásia'] }));
    expect(config).toEqual(asia);
  });

  it('regions vazio, só desconhecidos ou inválido volta ao padrão desse campo', () => {
    for (const regions of [[], ['Atlântida'], 'Ásia', null]) {
      const config = parseCustom(stored({ ...asia, regions }));
      expect(config).toEqual({ ...asia, regions: DEFAULT_CONFIG.regions });
    }
  });

  it('códigos que não existem no catálogo são descartados', () => {
    const config = parseCustom(stored({ ...asia, excluded: ['JP', 'XX', 42, 'JP'] }));
    expect(config.excluded).toEqual(['JP']);
    expect(parseCustom(stored({ ...asia, excluded: 'JP' })).excluded).toEqual([]);
  });

  it('size inválido volta a 10, e sovereignOnly inválido volta a desligado', () => {
    for (const size of [7, '10', 'todas', null]) {
      expect(parseCustom(stored({ ...asia, size })).size).toBe(10);
    }
    expect(parseCustom(stored({ ...asia, sovereignOnly: 'sim' })).sovereignOnly).toBe(false);
  });

  it('getItem que lança usa o padrão, e setItem que lança é ignorado', () => {
    const broken: ConfigStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(loadSettings(broken, knownCodes)).toEqual(DEFAULT_SETTINGS);
    expect(loadDifficulty(broken)).toBe('easy');
    expect(loadDifficulty(undefined)).toBe('easy');
    expect(() => saveSettings(broken, { difficulty: 'custom', custom: asia })).not.toThrow();
  });
});
