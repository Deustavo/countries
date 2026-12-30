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

const stored = (value: unknown) => JSON.stringify({ version: 1, ...(value as object) });

const asia: QuizConfig = { regions: ['Ásia'], sovereignOnly: true, excluded: ['JP'], size: 20 };

describe('armazenamento da configuração', () => {
  it('ida e volta: o que é salvo volta igual', () => {
    const storage = memoryStorage();
    saveConfig(storage, asia);
    expect(JSON.parse(storage.data.get(CONFIG_STORAGE_KEY)!)).toEqual({ version: 1, ...asia });
    expect(loadConfig(storage, knownCodes)).toEqual(asia);
  });

  it('"Todas" também volta', () => {
    const storage = memoryStorage();
    saveConfig(storage, { ...DEFAULT_CONFIG, size: 'all' });
    expect(loadConfig(storage, knownCodes).size).toBe('all');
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
    const raw = JSON.stringify({ ...asia, version: 2 });
    expect(parseStoredConfig(raw, knownCodes)).toEqual(DEFAULT_CONFIG);
    expect(parseStoredConfig(JSON.stringify(asia), knownCodes)).toEqual(DEFAULT_CONFIG);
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
