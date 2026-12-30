import { getCountries } from '@countries/countries';
import { matchesSearch } from './search';

const catalog = getCountries();

describe('busca de bandeiras', () => {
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
