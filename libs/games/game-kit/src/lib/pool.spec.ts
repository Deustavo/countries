import { getCountries } from '@countries/countries';
import {
  attemptLimit,
  DEFAULT_POOL_CONFIG,
  effectiveRoundSize,
  filterCandidates,
  type PoolConfig,
  regionCounts,
  REGIONS,
  selectPool,
} from './pool';

const catalog = getCountries();
const config = (overrides: Partial<PoolConfig>): PoolConfig => ({
  ...DEFAULT_POOL_CONFIG,
  ...overrides,
});
const codes = (list: readonly { code: string }[]) => list.map((c) => c.code);

describe('conjunto da rodada', () => {
  it('o padrão seleciona o catálogo inteiro', () => {
    expect(selectPool(catalog, DEFAULT_POOL_CONFIG)).toHaveLength(catalog.length);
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

  it('conta as bandeiras por continente, com e sem o filtro de soberania', () => {
    expect(regionCounts(catalog, DEFAULT_POOL_CONFIG)).toEqual({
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
    // O Brasil sai das Américas mesmo com o continente desmarcado.
    const counts = regionCounts(catalog, config({ excluded: ['BR', 'FR'], regions: ['Europa'] }));
    expect(counts['Américas']).toBe(48);
    expect(counts.Europa).toBe(55);
  });

  it('tentativas infinitas não têm limite', () => {
    expect(attemptLimit(config({ maxAttempts: 2 }))).toBe(2);
    expect(attemptLimit(config({ maxAttempts: 'unlimited' }))).toBe(Infinity);
  });
});
