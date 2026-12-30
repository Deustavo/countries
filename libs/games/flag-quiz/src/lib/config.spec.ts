import { getCountries } from '@countries/countries';
import {
  DEFAULT_CONFIG,
  effectiveRoundSize,
  filterCandidates,
  matchesSearch,
  MIN_POOL_SIZE,
  type QuizConfig,
  regionCounts,
  REGIONS,
  selectPool,
  startBlocker,
} from './config';

const catalog = getCountries();
const config = (overrides: Partial<QuizConfig>): QuizConfig => ({
  ...DEFAULT_CONFIG,
  ...overrides,
});
const codes = (list: readonly { code: string }[]) => list.map((c) => c.code);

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

  it('o padrão seleciona o catálogo inteiro', () => {
    expect(selectPool(catalog, DEFAULT_CONFIG)).toHaveLength(catalog.length);
  });

  it('só Europa traz só países e territórios europeus', () => {
    const pool = selectPool(catalog, config({ regions: ['Europa'] }));
    expect(pool).toHaveLength(56);
    expect(pool.every((c) => c.region === 'Europa')).toBe(true);
  });

  it('só soberanos tira os territórios, como Groenlândia e Aruba', () => {
    const pool = selectPool(catalog, config({ sovereignOnly: true }));
    expect(pool).toHaveLength(194);
    expect(pool.every((c) => c.sovereign)).toBe(true);
    expect(codes(pool)).not.toContain('GL');
    expect(codes(pool)).not.toContain('AW');
  });

  it('exclusão por código tira a bandeira do conjunto, mas não da lista de candidatos', () => {
    const c = config({ excluded: ['BR'] });
    expect(codes(selectPool(catalog, c))).not.toContain('BR');
    expect(codes(filterCandidates(catalog, c))).toContain('BR');
    expect(selectPool(catalog, c)).toHaveLength(catalog.length - 1);
  });

  it('a exclusão sobrevive a desmarcar e remarcar o continente', () => {
    const excluded = ['BR'];
    const semAmericas = config({ regions: REGIONS.filter((r) => r !== 'Américas'), excluded });
    expect(codes(filterCandidates(catalog, semAmericas))).not.toContain('BR');
    const deNovo = config({ ...semAmericas, regions: [...semAmericas.regions, 'Américas'] });
    expect(deNovo.excluded).toEqual(['BR']);
    expect(codes(filterCandidates(catalog, deNovo))).toContain('BR');
    expect(codes(selectPool(catalog, deNovo))).not.toContain('BR');
  });

  it('nenhum continente deixa o conjunto vazio', () => {
    expect(selectPool(catalog, config({ regions: [] }))).toEqual([]);
  });

  it('o tamanho da rodada é limitado ao conjunto, e a infinita não tem limite', () => {
    expect(effectiveRoundSize(config({ size: 10 }), 241)).toBe(10);
    expect(effectiveRoundSize(config({ size: 5 }), 241)).toBe(5);
    expect(effectiveRoundSize(config({ size: 10 }), 7)).toBe(7);
    expect(effectiveRoundSize(config({ size: 20 }), 20)).toBe(20);
    expect(effectiveRoundSize(config({ size: 'endless' }), 26)).toBe(Infinity);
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

  it('conta as bandeiras por continente, com e sem o filtro de soberania', () => {
    expect(regionCounts(catalog, DEFAULT_CONFIG)).toEqual({
      África: 57,
      Américas: 49,
      Ásia: 50,
      Europa: 56,
      Oceania: 26,
      Antártida: 3,
    });
    expect(regionCounts(catalog, config({ sovereignOnly: true }))).toEqual({
      África: 54,
      Américas: 35,
      Ásia: 46,
      Europa: 45,
      Oceania: 14,
      Antártida: 0,
    });
  });

  it('a busca ignora maiúsculas e acentos', () => {
    expect(matchesSearch('São Tomé e Príncipe', 'sao')).toBe(true);
    expect(matchesSearch('São Tomé e Príncipe', 'TOME')).toBe(true);
    expect(matchesSearch('Japão', 'japao')).toBe(true);
    expect(matchesSearch('Brasil', 'sao')).toBe(false);
    expect(matchesSearch('Brasil', '')).toBe(true);
    const found = catalog.filter((c) => matchesSearch(c.name, 'sao')).map((c) => c.name);
    expect(found).toContain('São Tomé e Príncipe');
  });
});
