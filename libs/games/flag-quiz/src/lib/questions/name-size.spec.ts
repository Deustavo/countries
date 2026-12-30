import { fittedChars, isLongName } from './name-size';

describe('tamanho do nome perguntado', () => {
  it('nome curto: cabe inteiro em uma linha', () => {
    expect(isLongName('África do Sul')).toBe(false);
    expect(fittedChars('África do Sul')).toBe(13);
    expect(fittedChars('Peru')).toBe(4);
  });

  it('nome longo: a maior palavra cabe em uma linha', () => {
    expect(isLongName('República Democrática do Congo')).toBe(true);
    expect(fittedChars('República Democrática do Congo')).toBe('Democrática'.length);
  });
});
