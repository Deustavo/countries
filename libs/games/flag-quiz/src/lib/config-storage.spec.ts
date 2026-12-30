import { getCountries } from '@countries/countries';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import {
  CONFIG_STORAGE_KEY,
  type ConfigStorage,
  loadConfig,
  parseStoredConfig,
  saveConfig,
} from './config-storage';

const knownCodes = new Set(getCountries().map((c) => c.code));

function memoryStorage(): ConfigStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const stored = (value: unknown) => JSON.stringify({ version: 3, ...(value as object) });

const asia: QuizConfig = {
  questionTypes: ['match-pairs'],
  regions: ['Ásia'],
  sovereignOnly: true,
  excluded: ['JP'],
  size: 20,
  maxAttempts: 'unlimited',
};

describe('armazenamento da configuração', () => {
  it('ida e volta: o que é salvo volta igual', () => {
    const storage = memoryStorage();
    saveConfig(storage, asia);
    expect(JSON.parse(storage.data.get(CONFIG_STORAGE_KEY)!)).toEqual({ version: 3, ...asia });
    expect(loadConfig(storage, knownCodes)).toEqual(asia);
  });

  it('"Infinita" também volta', () => {
    const storage = memoryStorage();
    saveConfig(storage, { ...DEFAULT_CONFIG, size: 'endless' });
    expect(loadConfig(storage, knownCodes).size).toBe('endless');
  });

  it.each([1, 2, 3])('"Todas", na versão %i, vira "Infinita" sem perder o resto', (version) => {
    const { questionTypes, maxAttempts, ...rest } = asia;
    const added = [{}, { questionTypes }, { questionTypes, maxAttempts }][version - 1];
    const raw = JSON.stringify({ version, ...rest, ...added, size: 'all' });
    expect(parseStoredConfig(raw, knownCodes)).toEqual({
      ...DEFAULT_CONFIG,
      ...rest,
      ...added,
      size: 'endless',
    });
  });

  it('sem nada guardado usa o padrão', () => {
    expect(parseStoredConfig(null, knownCodes)).toEqual(DEFAULT_CONFIG);
  });

  it('JSON corrompido usa o padrão', () => {
    expect(parseStoredConfig('{regions:', knownCodes)).toEqual(DEFAULT_CONFIG);
    expect(parseStoredConfig('"texto"', knownCodes)).toEqual(DEFAULT_CONFIG);
    expect(parseStoredConfig('null', knownCodes)).toEqual(DEFAULT_CONFIG);
  });

  it('versão desconhecida usa o padrão inteiro', () => {
    const raw = JSON.stringify({ ...asia, version: 4 });
    expect(parseStoredConfig(raw, knownCodes)).toEqual(DEFAULT_CONFIG);
    expect(parseStoredConfig(JSON.stringify(asia), knownCodes)).toEqual(DEFAULT_CONFIG);
  });

  it('versão 1, sem tipos de pergunta: mantém o resto e marca todos os tipos', () => {
    const { questionTypes: _, maxAttempts: __, ...old } = asia;
    const raw = JSON.stringify({ version: 1, ...old });
    expect(parseStoredConfig(raw, knownCodes)).toEqual({
      ...asia,
      questionTypes: DEFAULT_CONFIG.questionTypes,
      maxAttempts: 3,
    });
  });

  it('versão 2, sem tentativas: mantém o resto e usa 3', () => {
    const { maxAttempts: _, ...old } = asia;
    const raw = JSON.stringify({ version: 2, ...old });
    expect(parseStoredConfig(raw, knownCodes)).toEqual({ ...asia, maxAttempts: 3 });
  });

  it('tentativas ausentes ou inválidas viram 3, sem perder os outros campos', () => {
    for (const maxAttempts of [undefined, null, 0, 4, 5, 2.5, '3', 'all']) {
      const config = parseStoredConfig(stored({ ...asia, maxAttempts }), knownCodes);
      expect(config, String(maxAttempts)).toEqual({ ...asia, maxAttempts: 3 });
    }
  });

  it('tentativas 1, 2, 3 e infinitas voltam como foram guardadas', () => {
    for (const maxAttempts of [1, 2, 3, 'unlimited']) {
      const config = parseStoredConfig(stored({ ...asia, maxAttempts }), knownCodes);
      expect(config.maxAttempts).toBe(maxAttempts);
    }
  });

  it('tipos de pergunta: descarta os desconhecidos; sem nenhum válido, marca todos', () => {
    const types = (questionTypes: unknown) =>
      parseStoredConfig(stored({ ...asia, questionTypes }), knownCodes).questionTypes;
    expect(types(['type-name', 'capital', 'flag-to-name'])).toEqual(['flag-to-name', 'type-name']);
    for (const invalid of [[], ['capital'], 'type-name', null]) {
      expect(types(invalid)).toEqual(DEFAULT_CONFIG.questionTypes);
    }
  });

  it('continente desconhecido é descartado e os demais ficam', () => {
    const config = parseStoredConfig(
      stored({ ...asia, regions: ['Atlântida', 'Ásia'] }),
      knownCodes,
    );
    expect(config).toEqual(asia);
  });

  it('regions vazio, só desconhecidos ou inválido volta ao padrão desse campo', () => {
    for (const regions of [[], ['Atlântida'], 'Ásia', null]) {
      const config = parseStoredConfig(stored({ ...asia, regions }), knownCodes);
      expect(config).toEqual({ ...asia, regions: DEFAULT_CONFIG.regions });
    }
  });

  it('códigos que não existem no catálogo são descartados', () => {
    const config = parseStoredConfig(
      stored({ ...asia, excluded: ['JP', 'XX', 42, 'JP'] }),
      knownCodes,
    );
    expect(config.excluded).toEqual(['JP']);
    expect(parseStoredConfig(stored({ ...asia, excluded: 'JP' }), knownCodes).excluded).toEqual([]);
  });

  it('size inválido volta a 10, e sovereignOnly inválido volta a desligado', () => {
    for (const size of [7, '10', 'todas', null]) {
      expect(parseStoredConfig(stored({ ...asia, size }), knownCodes).size).toBe(10);
    }
    expect(
      parseStoredConfig(stored({ ...asia, sovereignOnly: 'sim' }), knownCodes).sovereignOnly,
    ).toBe(false);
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
    expect(loadConfig(broken, knownCodes)).toEqual(DEFAULT_CONFIG);
    expect(() => saveConfig(broken, asia)).not.toThrow();
  });
});
