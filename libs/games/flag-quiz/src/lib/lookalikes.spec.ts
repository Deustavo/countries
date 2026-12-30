import { getCountry } from '@countries/countries';
import { areLookalikes, LOOKALIKE_GROUPS } from './lookalikes';

describe('grupos de bandeiras parecidas', () => {
  it.each(LOOKALIKE_GROUPS.map((g) => [g.codes.join(' '), g.codes] as const))(
    '%s: 2 ou mais bandeiras, distintas e do catálogo',
    (_, codes) => {
      expect(codes.length).toBeGreaterThanOrEqual(2);
      expect(new Set(codes).size).toBe(codes.length);
      expect(codes.filter((code) => getCountry(code)?.code !== code)).toEqual([]);
    },
  );
});

describe('areLookalikes', () => {
  it.each([
    ['RO', 'TD'],
    ['ID', 'MC'],
    ['NL', 'LU'],
  ])('%s e %s são quase idênticas, nos dois sentidos', (a, b) => {
    for (const scope of ['all', 'near-identical'] as const) {
      expect(areLookalikes(a, b, scope)).toBe(true);
      expect(areLookalikes(b, a, scope)).toBe(true);
    }
  });

  it.each([
    ['AU', 'NZ'],
    ['EG', 'IQ'],
    ['HN', 'SV'],
    ['MC', 'SG'],
  ])('%s e %s são parecidas com detalhe', (a, b) => {
    expect(areLookalikes(a, b)).toBe(true);
    expect(areLookalikes(a, b, 'near-identical')).toBe(false);
  });

  it('não junta grupos diferentes nem uma bandeira com ela mesma', () => {
    expect(areLookalikes('RO', 'MC')).toBe(false);
    expect(areLookalikes('BR', 'JP')).toBe(false);
    expect(areLookalikes('RO', 'RO')).toBe(false);
  });
});
