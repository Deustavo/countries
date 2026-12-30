import { getCountries } from '@countries/countries';
import {
  customize,
  DEFAULT_SETTINGS,
  type DifficultyLevel,
  EASY_CODES,
  MEDIUM_EXTRA_CODES,
  selectPool,
} from '@countries/game-kit';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import { activeConfig, levelConfig, selectDifficulty } from './difficulty';

const catalog = getCountries();
const pool = (level: DifficultyLevel) =>
  selectPool(catalog, levelConfig(level, catalog)).map((c) => c.code);

const europe: QuizConfig = { ...DEFAULT_CONFIG, regions: ['Europa'], size: 5 };

describe('níveis de dificuldade', () => {
  it('as listas só têm códigos do catálogo, sem repetir', () => {
    const known = new Set(catalog.map((c) => c.code));
    const listed = [...EASY_CODES, ...MEDIUM_EXTRA_CODES];
    expect(listed.filter((code) => !known.has(code))).toEqual([]);
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('cada nível contém o anterior, e o difícil é o catálogo inteiro', () => {
    const [easy, medium, hard] = [pool('easy'), pool('medium'), pool('hard')];
    expect([easy.length, medium.length, hard.length]).toEqual([57, 157, catalog.length]);
    expect(medium).toEqual(expect.arrayContaining(easy));
  });

  it('exemplos de cada nível: os menos conhecidos entram aos poucos', () => {
    for (const code of ['BR', 'JP', 'FR']) expect(pool('easy')).toContain(code);
    for (const code of ['IS', 'FJ', 'GL', 'TV', 'AW']) expect(pool('easy')).not.toContain(code);
    for (const code of ['BR', 'IS', 'FJ', 'GL']) expect(pool('medium')).toContain(code);
    for (const code of ['TV', 'AW']) expect(pool('medium')).not.toContain(code);
  });

  it('as tentativas diminuem, e o resto é igual nos três', () => {
    const configs = (['easy', 'medium', 'hard'] as const).map((l) => levelConfig(l, catalog));
    expect(configs.map((c) => c.maxAttempts)).toEqual([3, 2, 1]);
    for (const c of configs) expect({ ...c, excluded: [], maxAttempts: 3 }).toEqual(DEFAULT_CONFIG);
  });

  it('começa no fácil', () => {
    expect(activeConfig(DEFAULT_SETTINGS, catalog)).toEqual(levelConfig('easy', catalog));
  });

  it('editar vira "Customizado", mesmo se ficar igual a um nível', () => {
    const settings = customize(levelConfig('easy', catalog));
    expect(settings.difficulty).toBe('custom');
  });

  it('escolher um nível guarda os ajustes, e "Customizado" os traz de volta', () => {
    const hard = selectDifficulty(customize(europe), 'hard', catalog);
    expect(activeConfig(hard, catalog)).toEqual(levelConfig('hard', catalog));
    expect(activeConfig(selectDifficulty(hard, 'custom', catalog), catalog)).toEqual(europe);
  });

  it('"Customizado" sem ajustes mantém a configuração do nível', () => {
    const custom = selectDifficulty({ difficulty: 'medium', custom: null }, 'custom', catalog);
    expect(custom).toEqual({ difficulty: 'custom', custom: levelConfig('medium', catalog) });
  });
});
