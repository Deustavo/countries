import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCountries } from '@countries/countries';
import { ShapeUtils, Vector2 } from 'three';
import { globeCatalog } from './config';
import {
  areaAt,
  type LonLat,
  parseWorld,
  pickArea,
  subdivide,
  toLonLat,
  toVec3,
  type WorldFile,
} from './geo';

const file = JSON.parse(
  readFileSync(
    resolve(import.meta.dirname, '../../../../../apps/web/public/globe/world.json'),
    'utf8',
  ),
) as WorldFile;
const world = parseWorld(file);
const catalog = globeCatalog(getCountries());

describe('mapa do globo', () => {
  it('tem as 237 entradas do catálogo, sem as nações do Reino Unido', () => {
    const codes = new Set(world.areas.map((a) => a.code));
    expect(catalog).toHaveLength(237);
    expect(catalog.filter((c) => !codes.has(c.code))).toEqual([]);
    expect(catalog.filter((c) => world.names[c.code] !== c.name)).toEqual([]);
  });

  it('quem não tem contorno é só um ponto', () => {
    const points = world.areas.filter((a) => a.shapes.length === 0).map((a) => a.code);
    expect(points.sort()).toEqual(['CC', 'CX', 'GI', 'MQ', 'TK', 'TV']);
  });

  it.each<[string, LonLat, string | undefined]>([
    ['Brasília', [-47.9, -15.8], 'BR'],
    ['Paris', [2.35, 48.85], 'FR'],
    ['Moscou', [37.6, 55.75], 'RU'],
    ['Chukotka, além do antimeridiano', [-175, 66.5], 'RU'],
    ['Lesoto, dentro da África do Sul', [28.3, -29.6], 'LS'],
    ['polo Sul', [0, -89.9], 'AQ'],
    ['Pristina', [21.17, 42.66], 'XK'],
    ['Hargeisa, na Somalilândia', [44.06, 9.56], 'SO'],
    ['norte de Chipre', [33.6, 35.3], 'CY'],
    ['meio do Atlântico', [-30, 0], undefined],
  ])('reconhece %s', (_, point, code) => {
    expect(areaAt(world, point)).toBe(code);
  });

  it('o centro de cada área fica dentro dela', () => {
    const outside = world.areas.filter(
      (a) => a.shapes.length && areaAt(world, a.center) !== a.code,
    );
    expect(outside.map((a) => a.code)).toEqual([]);
  });

  it('a cor desenhada e o clique concordam em todos os países', () => {
    const wrong: string[] = [];
    for (const { code, shapes } of world.areas) {
      const largest = shapes.reduce<(typeof shapes)[number] | undefined>(
        (best, s) => (!best || s.outer.length > best.outer.length ? s : best),
        undefined,
      );
      if (!largest) continue;
      const vectors = (ring: LonLat[]) => ring.map(([x, y]) => new Vector2(x, y));
      const points = [...largest.outer, ...largest.holes.flat()];
      const indices = subdivide(
        points,
        ShapeUtils.triangulateShape(vectors(largest.outer), largest.holes.map(vectors)),
      );
      const area = (i: number) => {
        const [a, b, c] = [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]];
        return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
      };
      let best = 0;
      for (let i = 3; i < indices.length; i += 3) if (area(i) > area(best)) best = i;
      const [a, b, c] = [0, 1, 2].map((k) => points[indices[best + k]]);
      const middle: LonLat = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
      // Ida e volta pela esfera, como num clique.
      if (areaAt(world, toLonLat(toVec3(middle))) !== code) wrong.push(code);
    }
    expect(wrong).toEqual([]);
  });
});

describe('pickArea', () => {
  const find = (code: string) => world.areas.find((a) => a.code === code)!;
  const options = {
    markers: ['SM', 'VA', 'TV', 'MT'].map((code) => ({ code, center: find(code).center })),
    landTolerance: 0.01,
    seaTolerance: 0.05,
  };

  it('no mar, aceita o marcador ou a costa mais próxima', () => {
    const [lon, lat] = find('TV').center;
    expect(pickArea(world, [lon + 1, lat], options)).toBe('TV');
    expect(pickArea(world, [-34, -8], options)).toBe('BR');
    expect(pickArea(world, [-30, 0], options)).toBeUndefined();
  });

  it('em terra, o marcador só ganha com o toque em cima dele', () => {
    const [lon, lat] = find('SM').center;
    expect(pickArea(world, [lon, lat], options)).toBe('SM');
    expect(pickArea(world, [lon - 1.5, lat], options)).toBe('IT');
  });
});
