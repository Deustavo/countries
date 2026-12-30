import { getCountry } from '@countries/countries';
import { isAcceptedName, isMainName } from './answer-text';

const country = (code: string) => {
  const found = getCountry(code);
  if (!found) throw new Error(`país desconhecido: ${code}`);
  return found;
};

describe('isAcceptedName', () => {
  it.each([
    ['nome exato', 'JP', 'Japão', true],
    ['sem acentos nem maiúsculas', 'ST', 'sao tome e principe', true],
    ['hífen no lugar de espaço', 'GW', 'guine bissau', true],
    ['espaços a mais', 'CR', '  costa   rica ', true],
    ['outro nome comum', 'NL', 'Holanda', true],
    ['outro nome sem acento', 'CZ', 'republica tcheca', true],
    ['nome em inglês', 'DE', 'germany', true],
    ['nome igual nos dois idiomas', 'AR', 'Argentina', true],
    ['nome incompleto', 'GW', 'Guiné', false],
    ['erro de digitação', 'BR', 'Brasl', false],
    ['nome de outro país', 'JP', 'China', false],
    ['nome que serve a dois países', 'CD', 'Congo', false],
    ['vazio', 'BR', '', false],
  ])('%s', (_, code, text, accepted) => {
    expect(isAcceptedName(country(code), text)).toBe(accepted);
  });

  it('isMainName só aceita o nome principal', () => {
    expect(isMainName(country('NL'), 'paises baixos')).toBe(true);
    expect(isMainName(country('NL'), 'Holanda')).toBe(false);
  });
});
