/**
 * Gera os mapas do jogo "Países no mapa".
 *
 *   npx nx run map-globe:generate
 *
 * Fontes: world-atlas (Natural Earth, domínio público) para os contornos, 1:50m no globo e 1:110m no
 * cartão; world-countries para trocar o código numérico pelo alfa-2 e localizar o que falta no atlas;
 * catálogo do site e Intl.DisplayNames para os nomes.
 *
 * Saídas (versionadas), em apps/web/public/globe:
 * - world.json: contornos, pontos e nomes do globo;
 * - world-map.svg: mapa-múndi do cartão da página inicial.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { feature, neighbors } from 'topojson-client';
import { BORDER, LAND, OCEAN } from '../../libs/games/map-globe/src/lib/colors.ts';
import { type LonLat, unwrapRing } from '../../libs/games/map-globe/src/lib/geo.ts';

const root = resolve(import.meta.dirname, '../..');
const outDir = resolve(root, 'apps/web/public/globe');
const readJson = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));

/** Limite do mapa-múndi, que a página inicial baixa. */
const MAX_SVG_BYTES = 40 * 1024;

/** Áreas sem código numérico no atlas. As em disputa contam para o país reconhecido pela ONU. */
const codeByAtlasName: Record<string, string> = {
  Kosovo: 'XK',
  Somaliland: 'SO',
  'N. Cyprus': 'CY',
};

type AtlasGeometry = { type: string; id?: string; arcs: unknown; properties: { name: string } };
type SourceCountry = { cca2: string; ccn3: string; latlng: [number, number] };
type Point = [x: number, y: number];
type AtlasTransform = { scale: Point; translate: Point };

const source: SourceCountry[] = readJson('node_modules/world-countries/countries.json');
const catalog: { code: string; name: string }[] = readJson(
  'libs/countries/src/data/countries.json',
);
/** O atlas não separa as nações do Reino Unido, que ficam fora do jogo. */
const playable = catalog.filter((c) => !c.code.startsWith('GB-'));

const codeByNumber = new Map(source.map((c) => [c.ccn3, c.cca2]));
const codeOf = ({ id, properties }: AtlasGeometry) =>
  (id && codeByNumber.get(id)) || codeByAtlasName[properties.name];

function createGlobe() {
  const atlas = readJson('node_modules/world-atlas/countries-50m.json');
  const catalogNames = new Map(catalog.map((c) => [c.code, c.name]));
  const regionNames = new Intl.DisplayNames('pt-BR', { type: 'region' });

  const names: Record<string, string> = {};
  const geometries = (atlas.objects.countries.geometries as AtlasGeometry[]).map((geometry) => {
    const code = codeOf(geometry);
    if (code) names[code] = catalogNames.get(code) ?? regionNames.of(code) ?? code;
    // Sem código (ex.: geleira de Siachen): aparece no globo, mas não responde a cliques.
    return { type: geometry.type, arcs: geometry.arcs, properties: { code: code ?? '' } };
  });

  /** Entradas do catálogo que o atlas não separa: viram só um marcador. */
  const points = playable
    .filter((c) => !names[c.code])
    .map((c) => {
      const position = source.find((s) => s.cca2 === c.code)?.latlng;
      if (!position) throw new Error(`Sem contorno nem posição: ${c.code} (${c.name})`);
      names[c.code] = c.name;
      return { code: c.code, lat: position[0], lon: position[1] };
    });

  return {
    names,
    points,
    topology: {
      type: 'Topology',
      transform: atlas.transform,
      arcs: atlas.arcs,
      objects: { countries: { type: 'GeometryCollection', geometries } },
    },
  };
}

/** Parte de um anel entre dois meridianos, que passa a ter arestas sobre eles. */
function clipLongitudes(ring: readonly LonLat[], west: number, east: number): LonLat[] {
  const clip = (points: readonly LonLat[], limit: number, side: 1 | -1) =>
    points.flatMap((point, i): LonLat[] => {
      const previous = points.at(i - 1) ?? point;
      const inside = ([lon]: LonLat) => (lon - limit) * side >= 0;
      if (inside(point) === inside(previous)) return inside(point) ? [point] : [];
      const t = (limit - previous[0]) / (point[0] - previous[0]);
      const crossing: LonLat = [limit, previous[1] + (point[1] - previous[1]) * t];
      return inside(point) ? [crossing, point] : [crossing];
    });
  return clip(clip(ring, west, 1), east, -1);
}

/** Projeção Natural Earth (Šavrič et al., 2011): o polinômio dá x e y a partir dos radianos. */
function project([lon, lat]: readonly number[]): Point {
  const [l, p] = [(lon * Math.PI) / 180, (lat * Math.PI) / 180];
  const p2 = p * p;
  const p4 = p2 * p2;
  return [
    l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
}

/**
 * Tira dos arcos os pontos a menos de `minStep` graus do anterior. Cada arco é a fronteira inteira
 * entre dois países: simplificado uma vez só, não deixa fresta entre eles.
 */
function simplifyArcs({ arcs, transform }: { arcs: Point[][]; transform: AtlasTransform }) {
  const minStep = 0.8;
  const { scale, translate } = transform;
  return arcs.map((arc) => {
    let [x, y] = [0, 0];
    const points = arc.map(([dx, dy]): Point => {
      [x, y] = [x + dx, y + dy];
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
    const kept = [points[0]];
    for (const point of points.slice(1, -1)) {
      const [lastX, lastY] = kept[kept.length - 1];
      if (Math.hypot(point[0] - lastX, point[1] - lastY) >= minStep) kept.push(point);
    }
    return [...kept, points[points.length - 1]];
  });
}

function createWorldMap() {
  const source110 = readJson('node_modules/world-atlas/countries-110m.json');
  const atlas = { ...source110, arcs: simplifyArcs(source110), transform: undefined };
  const { countries } = atlas.objects;
  const geometries = countries.geometries as AtlasGeometry[];

  /** Cada país com uma cor diferente da dos vizinhos; áreas do mesmo país, com a mesma. */
  const colorByCode = new Map<string, number>();
  const keys = geometries.map((g) => codeOf(g) ?? g.properties.name);
  const adjacent = neighbors(geometries as never) as number[][];
  keys.forEach((key, index) => {
    if (colorByCode.has(key)) return;
    const used = new Set(adjacent[index].map((i) => colorByCode.get(keys[i])));
    // Começar num lugar diferente a cada país espalha as cores, também entre as ilhas.
    const order = LAND.map((_, i) => (i + index) % LAND.length);
    colorByCode.set(key, order.find((color) => !used.has(color)) ?? order[0]);
  });

  const WIDTH = 800;
  const MARGIN = 6;
  const [right] = project([180, 0]);
  const [, top] = project([0, 90]);
  const scale = (WIDTH / 2 - MARGIN) / right;
  const height = Math.ceil(2 * (top * scale + MARGIN));
  const toPixels = (point: readonly number[]): Point => {
    const [x, y] = project(point);
    return [Math.round(WIDTH / 2 + x * scale), Math.round(height / 2 - y * scale)];
  };
  /** Caminho em passos inteiros, bem mais curto que com coordenadas absolutas. */
  const toPath = (ring: readonly (readonly number[])[]) => {
    const pixels = ring.map(toPixels);
    let [x, y] = pixels[0];
    let path = `M${x} ${y}l`;
    let steps = 0;
    for (const [nextX, nextY] of pixels.slice(1)) {
      if (nextX === x && nextY === y) continue;
      const [dx, dy] = [nextX - x, nextY - y];
      path += `${steps > 0 && dx >= 0 ? ' ' : ''}${dx}${dy >= 0 ? ' ' : ''}${dy}`;
      [x, y] = [nextX, nextY];
      steps++;
    }
    // Ilhas menores que um pixel somem.
    return steps > 2 ? `${path}z` : '';
  };

  const paths = LAND.map(() => '');
  const { features } = feature(atlas, countries) as unknown as {
    features: { geometry: { type: string; coordinates: never } }[];
  };
  features.forEach(({ geometry }, index) => {
    const polygons: number[][][][] =
      geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    const color = colorByCode.get(keys[index]) ?? 0;
    for (const ring of polygons.flat()) {
      // Na Antártida, o atlas traz um anel só em volta do polo: não é contorno.
      if (ring.every(([, lat]) => lat < -89.9)) continue;
      const whole = unwrapRing(ring);
      // Quem cruza o antimeridiano (Rússia, Fiji) aparece nas duas bordas do mapa.
      for (const shift of [-360, 0, 360]) {
        const shifted = whole.map(([lon, lat]): LonLat => [lon + shift, lat]);
        const visible = clipLongitudes(shifted, -180, 180);
        if (visible.length > 2) paths[color] += toPath(visible);
      }
    }
  });

  const edge = (lon: number, from: number, to: number) =>
    Array.from({ length: 37 }, (_, i) => [lon, from + ((to - from) * i) / 36]);
  const ocean = toPath([...edge(-180, -90, 90), ...edge(180, 90, -90)]);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}">`,
    `<path fill="${OCEAN}" d="${ocean}"/>`,
    `<g stroke="${BORDER}" stroke-width="1.2" stroke-linejoin="round">`,
    ...paths.map((d, i) => `<path fill="${LAND[i]}" d="${d}"/>`),
    // Por cima: esconde as arestas do corte no antimeridiano.
    `</g><path fill="none" stroke="${BORDER}" stroke-width="5" d="${ocean}"/></svg>\n`,
  ].join('');
}

const globe = createGlobe();
const missing = playable.filter((c) => !globe.names[c.code]);
if (missing.length > 0) throw new Error(`Fora do globo: ${missing.map((c) => c.code).join(', ')}`);
const worldMap = createWorldMap();
if (worldMap.length > MAX_SVG_BYTES)
  throw new Error(`world-map.svg passou do limite: ${worldMap.length} bytes`);

mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'world.json'), JSON.stringify(globe));
writeFileSync(resolve(outDir, 'world-map.svg'), worldMap);
console.log(
  `${playable.length} países e territórios; só com marcador: ${globe.points.map((p) => p.code).join(', ')}`,
);
console.log(`world-map.svg: ${(worldMap.length / 1024).toFixed(1)} KB`);
