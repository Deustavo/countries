import { foldAccents, normalizeName } from './normalize-name';

describe('normalizeName', () => {
  it.each([
    ['acentos', 'São Tomé e Príncipe', 'sao tome e principe'],
    ['maiúsculas', 'BRASIL', 'brasil'],
    ['hífen', 'Guiné-Bissau', 'guine bissau'],
    ['parênteses', 'Ilhas Cocos (Keeling)', 'ilhas cocos keeling'],
    ['espaços a mais', '  Costa   Rica ', 'costa rica'],
    ['letra com anel', 'Ilhas Åland', 'ilhas aland'],
    ['só pontuação', ' -.() ', ''],
  ])('ignora %s', (_, text, expected) => {
    expect(normalizeName(text)).toBe(expected);
  });

  it('não junta palavras nem corrige erros de digitação', () => {
    expect(normalizeName('Costa Rica')).not.toBe(normalizeName('CostaRica'));
    expect(normalizeName('Brasl')).not.toBe(normalizeName('Brasil'));
  });
});

describe('foldAccents', () => {
  it('tira acentos e maiúsculas, mas mantém pontuação e espaços', () => {
    expect(foldAccents('Guiné-Bissau ')).toBe('guine-bissau ');
  });
});
