import { getCountries } from '@countries/countries';
import {
  createLevels,
  customize,
  DEFAULT_SETTINGS,
  EASY_CODES,
  MEDIUM_EXTRA_CODES,
} from './difficulty';
import { DEFAULT_POOL_CONFIG, type PoolConfig } from './pool';

const catalog = getCountries();
const defaults: PoolConfig & { color: string } = { ...DEFAULT_POOL_CONFIG, color: 'azul' };
const { activeConfig, levelConfig, selectDifficulty } = createLevels(defaults);

describe('níveis de dificuldade', () => {
  it('as listas só têm códigos do catálogo, sem repetir', () => {
    const known = new Set(catalog.map((c) => c.code));
    const listed = [...EASY_CODES, ...MEDIUM_EXTRA_CODES];
    expect(listed.filter((code) => !known.has(code))).toEqual([]);
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('os campos próprios do jogo vêm da configuração padrão dele', () => {
    for (const level of ['easy', 'medium', 'hard'] as const)
      expect(levelConfig(level, catalog).color).toBe('azul');
  });

  it('a primeira visita é no fácil', () => {
    expect(activeConfig(DEFAULT_SETTINGS, catalog)).toEqual(levelConfig('easy', catalog));
  });

  it('escolher um nível guarda os ajustes, e "Customizado" os traz de volta', () => {
    const edited = { ...defaults, color: 'verde' };
    const hard = selectDifficulty(customize(edited), 'hard', catalog);
    expect(activeConfig(hard, catalog)).toEqual(levelConfig('hard', catalog));
    expect(activeConfig(selectDifficulty(hard, 'custom', catalog), catalog)).toEqual(edited);
  });
});
