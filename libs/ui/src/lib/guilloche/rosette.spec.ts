import { ROSETTE_EXTENT, rosettePaths } from './rosette';

describe('rosettePaths', () => {
  it('gera 9 curvas fechadas, iguais a cada chamada', () => {
    const paths = rosettePaths(300, 380, 330);
    expect(paths).toHaveLength(9);
    for (const path of paths) expect(path).toMatch(/^M[^MZ]+Z$/);
    expect(rosettePaths(300, 380, 330)).toEqual(paths);
  });

  it('usa uma casa decimal em todas as coordenadas', () => {
    const numbers =
      rosettePaths(100, 100, 86)
        .join(' ')
        .match(/-?[\d.]+/g) ?? [];
    expect(numbers).toHaveLength(9 * (1 + 120) * 2);
    for (const number of numbers) expect(number).toMatch(/^-?\d+\.\d$/);
  });

  it('não passa da extensão declarada', () => {
    // Em cada trecho, só o último par é um ponto da curva; o primeiro é o de controle.
    const ends = rosettePaths(0, 0, 1000).flatMap((path) =>
      [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[QZ])/g)].map(([, x, y]) =>
        Math.hypot(Number(x), Number(y)),
      ),
    );
    expect(ends).toHaveLength(9 * (1 + 60));
    expect(Math.max(...ends)).toBeLessThanOrEqual(ROSETTE_EXTENT * 1000 + 0.1);
  });
});
