import { drawUnrepeated, MAX_REPEAT_DISTANCE } from './draw';
import { seededRng } from './rng';

const pool = (size: number) => Array.from({ length: size }, (_, i) => ({ code: `C${i}` }));

function drawMany(size: number, count: number) {
  const rng = seededRng(size);
  const drawn: string[] = [];
  for (let i = 0; i < count; i++) drawn.push(drawUnrepeated(pool(size), drawn, rng).code);
  return drawn;
}

describe('drawUnrepeated', () => {
  it.each([
    [4, 2],
    [7, 3],
    [19, 9],
    [20, MAX_REPEAT_DISTANCE],
    [100, MAX_REPEAT_DISTANCE],
  ])('num conjunto de %i, ninguém volta em %i perguntas', (size, distance) => {
    const drawn = drawMany(size, 300);
    drawn.forEach((code, i) => {
      expect(drawn.slice(Math.max(0, i - distance), i)).not.toContain(code);
    });
  });

  it('passada a distância, o país pode voltar', () => {
    expect(new Set(drawMany(4, 50)).size).toBe(4);
  });

  it('com um país só, ele se repete; sem nenhum, falha', () => {
    expect(drawUnrepeated(pool(1), ['C0'], seededRng(1)).code).toBe('C0');
    expect(() => drawUnrepeated([], [], seededRng(1))).toThrow();
  });
});
