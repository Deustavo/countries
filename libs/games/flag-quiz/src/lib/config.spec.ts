import { getCountries } from '@countries/countries';
import { MIN_POOL_SIZE, REGIONS, selectPool } from '@countries/game-kit';
import { DEFAULT_CONFIG, type QuizConfig, startBlocker } from './config';

const catalog = getCountries();
const config = (overrides: Partial<QuizConfig>): QuizConfig => ({
  ...DEFAULT_CONFIG,
  ...overrides,
});

describe('configuração da rodada', () => {
  it('o padrão marca todos os tipos de pergunta e os 6 continentes, sem filtro, sem exclusões e tamanho 10', () => {
    expect(DEFAULT_CONFIG).toEqual({
      questionTypes: ['flag-to-name', 'name-to-flag', 'type-name', 'match-pairs'],
      regions: ['África', 'Américas', 'Ásia', 'Europa', 'Oceania', 'Antártida'],
      sovereignOnly: false,
      excluded: [],
      size: 10,
      maxAttempts: 3,
    });
    expect(REGIONS).toEqual(DEFAULT_CONFIG.regions);
  });

  it('só começa com pelo menos 4 bandeiras', () => {
    expect(MIN_POOL_SIZE).toBe(4);
    expect(startBlocker(DEFAULT_CONFIG, 3)).toBe('pool');
    expect(startBlocker(DEFAULT_CONFIG, 4)).toBeUndefined();
    const antarctica = config({ regions: ['Antártida'] });
    expect(startBlocker(antarctica, selectPool(catalog, antarctica).length)).toBe('pool');
  });

  it('só começa com algum tipo de pergunta; a falta de bandeiras é avisada antes', () => {
    const none = config({ questionTypes: [] });
    expect(startBlocker(none, 4)).toBe('types');
    expect(startBlocker(none, 3)).toBe('pool');
    expect(startBlocker(config({ questionTypes: ['type-name'] }), 4)).toBeUndefined();
  });
});
