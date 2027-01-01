import { getCountries } from '@countries/countries';
import { customize, DEFAULT_SETTINGS, selectPool } from '@countries/game-kit/settings';
import {
  activeConfig,
  canStart,
  CONFIG_STORAGE_KEY,
  DEFAULT_CONFIG,
  globeCatalog,
  levelConfig,
  loadDifficulty,
  loadSettings,
  MATCH_MAX_ATTEMPTS,
  matchConfig,
  matchPool,
  type MapConfig,
  parseStoredSettings,
  saveSettings,
  selectDifficulty,
} from './config';

const catalog = globeCatalog(getCountries());
const known = new Set(catalog.map((c) => c.code));
const LEVELS = ['easy', 'medium', 'hard'] as const;
const pool = (config: MapConfig) => selectPool(catalog, config).map((c) => c.code);

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('configuração do globo', () => {
  it('as nações do Reino Unido ficam fora, e o Reino Unido, dentro', () => {
    expect(catalog.filter((c) => c.code.startsWith('GB')).map((c) => c.code)).toEqual(['GB']);
  });

  it('cada nível tem 57, 154 e 237 países e 3, 2 e 1 tentativas', () => {
    const configs = LEVELS.map((level) => levelConfig(level, catalog));
    expect(configs.map((c) => pool(c).length)).toEqual([57, 154, 237]);
    expect(configs.map((c) => c.maxAttempts)).toEqual([3, 2, 1]);
    for (const c of configs) expect({ ...c, excluded: [], maxAttempts: 3 }).toEqual(DEFAULT_CONFIG);
  });

  it('o padrão tem todos os continentes, 10 perguntas, bandeira e nome', () => {
    expect(DEFAULT_CONFIG).toMatchObject({ prompt: 'both', size: 10, sovereignOnly: false });
    expect(DEFAULT_CONFIG.regions).toHaveLength(6);
  });

  it('o fácil tem os conhecidos, e não ilhas e territórios', () => {
    const easy = pool(levelConfig('easy', catalog));
    expect(easy).toEqual(expect.arrayContaining(['BR', 'JP', 'FR']));
    expect(easy).not.toContain('TV');
    expect(easy).not.toContain('AW');
  });

  it('editar mantém o resto do nível; "Customizado" traz os ajustes de volta', () => {
    const easy = levelConfig('easy', catalog);
    const edited = customize({ ...easy, prompt: 'flag' as const });
    expect(activeConfig(edited, catalog)).toEqual({ ...easy, prompt: 'flag' });
    const hard = selectDifficulty(edited, 'hard', catalog);
    expect(activeConfig(selectDifficulty(hard, 'custom', catalog), catalog).prompt).toBe('flag');
  });

  it('precisa de 4 países', () => {
    expect([3, 4].map(canStart)).toEqual([false, true]);
  });
});

describe('partida online do mapa', () => {
  const countries = getCountries();
  const codes = matchPool(countries).map((c) => c.code);

  it('tem mais de 10 países, todos soberanos', () => {
    expect(codes.length).toBeGreaterThan(10);
    expect(matchPool(countries).every((c) => c.sovereign)).toBe(true);
  });

  it('não tem nações do Reino Unido nem territórios', () => {
    for (const code of ['GB-ENG', 'GB-SCT', 'GB-WLS', 'GL', 'PR', 'HK'])
      expect(codes).not.toContain(code);
    expect(codes).toEqual(expect.arrayContaining(['BR', 'GB', 'JP']));
  });

  it('é o médio soberano, com bandeira e nome e 3 tentativas', () => {
    const medium = levelConfig('medium', catalog);
    expect(matchConfig(countries)).toEqual({
      ...medium,
      sovereignOnly: true,
      prompt: 'both',
      maxAttempts: 3,
    });
    expect(codes).toEqual(pool({ ...medium, sovereignOnly: true }));
    expect(MATCH_MAX_ATTEMPTS).toBe(3);
  });

  it('depende só do catálogo, não da configuração guardada', () => {
    const storage = memoryStorage();
    const custom: MapConfig = { ...DEFAULT_CONFIG, prompt: 'name', regions: ['Europa'], size: 5 };
    saveSettings(storage, { difficulty: 'hard', custom });
    expect(matchPool(countries).map((c) => c.code)).toEqual(codes);
    expect(matchConfig(countries).prompt).toBe('both');
    expect(loadSettings(storage, known)).toEqual({ difficulty: 'hard', custom });
  });
});

describe('gravação da configuração do globo', () => {
  const custom: MapConfig = { ...DEFAULT_CONFIG, prompt: 'name', regions: ['Europa'], size: 5 };

  it('ida e volta, em chave própria', () => {
    const storage = memoryStorage();
    saveSettings(storage, { difficulty: 'hard', custom });
    expect([...storage.data.keys()]).toEqual([CONFIG_STORAGE_KEY]);
    expect(loadSettings(storage, known)).toEqual({ difficulty: 'hard', custom });
    expect(loadDifficulty(storage)).toBe('hard');
  });

  it('não lê a configuração do jogo de bandeiras', () => {
    const storage = memoryStorage();
    storage.setItem(
      'countries:flag-quiz:config',
      JSON.stringify({ version: 4, difficulty: 'hard', custom: null }),
    );
    expect(loadDifficulty(storage)).toBe('easy');
  });

  it('dado corrompido ou de outra versão vira o nível fácil', () => {
    for (const raw of [null, '{x', '3', '{}', JSON.stringify({ version: 9, difficulty: 'hard' })])
      expect(parseStoredSettings(raw, known)).toEqual(DEFAULT_SETTINGS);
  });

  it('só o campo inválido volta ao padrão', () => {
    const raw = (fields: object) =>
      JSON.stringify({ version: 1, difficulty: 'custom', custom: { ...custom, ...fields } });
    expect(parseStoredSettings(raw({ prompt: 'capital' }), known).custom).toEqual({
      ...custom,
      prompt: 'both',
    });
    expect(
      parseStoredSettings(raw({ excluded: ['GB-SCT', 'BR'] }), known).custom?.excluded,
    ).toEqual(['BR']);
  });
});
