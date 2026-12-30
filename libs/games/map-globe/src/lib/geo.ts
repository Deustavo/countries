/**
 * Geometria do globo, sem three.js: leitura do mapa, triangulação e "que país está aqui?".
 *
 * Tudo é feito em graus num plano longitude × latitude. Os anéis são "desenrolados": a longitude
 * pode passar de 180° para um país que cruza o antimeridiano (Rússia, Fiji) ficar inteiro.
 */
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

export type LonLat = [lon: number, lat: number];
export type Vec3 = [x: number, y: number, z: number];

/** Conteúdo de `/globe/world.json`, gerado por `tools/scripts/generate-globe.ts`. */
export type WorldFile = {
  names: Record<string, string>;
  /** Países que não têm contorno no mapa: aparecem só como marcador. */
  points: { code: string; lat: number; lon: number }[];
  topology: Topology<{ countries: GeometryCollection<{ code: string }> }>;
};

export type Shape = {
  outer: LonLat[];
  holes: LonLat[][];
  /** [lonMin, latMin, lonMax, latMax] */
  bbox: [number, number, number, number];
};

export type GlobeArea = {
  /** Vazio nas áreas sem dono definido, que não respondem a cliques. */
  code: string;
  shapes: Shape[];
  /** Centro da maior parte do território: onde fica o marcador e para onde o globo gira. */
  center: LonLat;
  /** Lado aproximado da maior parte, em radianos: decide se o país precisa de marcador. */
  size: number;
};

export type World = { areas: GlobeArea[]; names: Record<string, string> };

const RAD = Math.PI / 180;

export function toVec3([lon, lat]: LonLat, radius = 1): Vec3 {
  const c = Math.cos(lat * RAD) * radius;
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD) * radius, c * Math.cos(lon * RAD)];
}

export function toLonLat([x, y, z]: Vec3): LonLat {
  return [Math.atan2(x, z) / RAD, Math.asin(y / Math.hypot(x, y, z)) / RAD];
}

/** Distância angular em radianos. */
export function angularDistance(a: LonLat, b: LonLat): number {
  const p = toVec3(a);
  const q = toVec3(b);
  // Pela corda, e não pelo produto escalar: mais precisa em distâncias pequenas.
  return 2 * Math.asin(Math.min(1, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 2));
}

/** Remove os saltos de ±360° na longitude. */
export function unwrapLine(line: readonly (readonly number[])[]): LonLat[] {
  const result: LonLat[] = [];
  let previous = line[0][0];
  for (const [rawLon, lat] of line) {
    const lon = rawLon - 360 * Math.round((rawLon - previous) / 360);
    result.push([lon, lat]);
    previous = lon;
  }
  return result;
}

/** Anel desenrolado, sem o ponto repetido no fim. */
export function unwrapRing(ring: readonly (readonly number[])[]): LonLat[] {
  const result = unwrapLine(ring);
  const first = result[0];
  const last = result[result.length - 1];
  if (Math.abs(last[0] - first[0]) > 180) {
    // Deu a volta no planeta: é a Antártida, e o interior vai até o polo.
    result.push([last[0], -90], [first[0], -90]);
  } else {
    result.pop();
  }
  return result;
}

function signedArea(ring: readonly LonLat[], lonScale: number): number {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]) * lonScale;
  }
  return sum / 2;
}

function centroid(ring: readonly LonLat[]): LonLat {
  const [ox, oy] = ring[0];
  let x = 0;
  let y = 0;
  let total = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = [ring[j][0] - ox, ring[j][1] - oy];
    const [bx, by] = [ring[i][0] - ox, ring[i][1] - oy];
    const cross = ax * by - bx * ay;
    total += cross;
    x += (ax + bx) * cross;
    y += (ay + by) * cross;
  }
  return total === 0 ? ring[0] : [ox + x / (3 * total), oy + y / (3 * total)];
}

/**
 * Ponto dentro da forma: o centroide ou, se ele cair fora (países côncavos, como Israel e
 * Croácia), o meio do trecho mais largo na mesma latitude.
 */
function innerPoint({ outer, holes }: Shape): LonLat {
  const [lon, lat] = centroid(outer);
  if (inRing(outer, lon, lat) && !holes.some((hole) => inRing(hole, lon, lat))) return [lon, lat];
  const crossings: number[] = [];
  for (const ring of [outer, ...holes]) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > lat !== yj > lat) crossings.push(((xj - xi) * (lat - yi)) / (yj - yi) + xi);
    }
  }
  crossings.sort((a, b) => a - b);
  let best: LonLat = [lon, lat];
  let widest = 0;
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    const width = crossings[i + 1] - crossings[i];
    if (width > widest) {
      widest = width;
      best = [(crossings[i] + crossings[i + 1]) / 2, lat];
    }
  }
  return best;
}

function toShape(allRings: number[][][]): Shape {
  // Na Antártida, o atlas traz um anel só em volta do polo, antes do litoral: não é contorno.
  const rings = allRings.filter((ring) => ring.some(([, lat]) => lat > -89.9));
  const outer = unwrapRing(rings[0]);
  const lons = outer.map((p) => p[0]);
  const lats = outer.map((p) => p[1]);
  const bbox: Shape['bbox'] = [
    Math.min(...lons),
    Math.min(...lats),
    Math.max(...lons),
    Math.max(...lats),
  ];
  const middle = (bbox[0] + bbox[2]) / 2;
  const holes = rings.slice(1).map((ring) => {
    const hole = unwrapRing(ring);
    const shift = 360 * Math.round((middle - hole[0][0]) / 360);
    return hole.map(([lon, lat]): LonLat => [lon + shift, lat]);
  });
  return { outer, holes, bbox };
}

export function parseWorld(file: WorldFile): World {
  const { features } = feature(file.topology, file.topology.objects.countries);
  const areas = features.map(({ geometry, properties }): GlobeArea => {
    const polygons =
      geometry.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry.type === 'MultiPolygon'
          ? geometry.coordinates
          : [];
    const shapes = polygons.map(toShape);
    let center: LonLat = [0, 0];
    let largest = 0;
    for (const shape of shapes) {
      const point = innerPoint(shape);
      const area = Math.abs(signedArea(shape.outer, Math.cos(point[1] * RAD))) * RAD * RAD;
      if (area > largest) {
        largest = area;
        center = point;
      }
    }
    return { code: properties.code, shapes, center, size: Math.sqrt(largest) };
  });
  for (const { code, lon, lat } of file.points) {
    areas.push({ code, shapes: [], center: [lon, lat], size: 0 });
  }
  return { areas, names: file.names };
}

function inRing(ring: readonly LonLat[], lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Código da área que contém o ponto; `undefined` no mar. */
export function areaAt(world: World, [lon, lat]: LonLat): string | undefined {
  for (const { code, shapes } of world.areas) {
    for (const { outer, holes, bbox } of shapes) {
      if (lat < bbox[1] || lat > bbox[3]) continue;
      for (const x of [lon, lon - 360, lon + 360]) {
        if (x < bbox[0] || x > bbox[2]) continue;
        if (inRing(outer, x, lat) && !holes.some((hole) => inRing(hole, x, lat))) return code;
      }
    }
  }
  return undefined;
}

export type PickOptions = {
  /** Marcadores visíveis agora. */
  markers: readonly { code: string; center: LonLat }[];
  /** Raios de tolerância, em radianos: sobre terra (só o próprio marcador) e sobre o mar. */
  landTolerance: number;
  seaTolerance: number;
};

/**
 * País escolhido por um toque. O dedo é impreciso: no mar, vale o marcador ou a costa mais
 * próxima; em terra, um marcador só ganha se o toque for nele (San Marino não rouba a Itália).
 */
export function pickArea(world: World, point: LonLat, options: PickOptions): string | undefined {
  const direct = areaAt(world, point);
  const reach = direct === undefined ? options.seaTolerance : options.landTolerance;
  let nearest: string | undefined;
  let nearestDistance = reach;
  for (const marker of options.markers) {
    const distance = angularDistance(point, marker.center);
    if (distance <= nearestDistance) {
      nearest = marker.code;
      nearestDistance = distance;
    }
  }
  if (nearest) return nearest;
  if (direct !== undefined) return direct || undefined;

  const lonScale = Math.max(Math.cos(point[1] * RAD), 0.05);
  for (const fraction of [0.35, 0.7, 1]) {
    const reachDegrees = (options.seaTolerance * fraction) / RAD;
    for (let step = 0; step < 12; step++) {
      const angle = (step / 12) * 2 * Math.PI;
      const found = areaAt(world, [
        point[0] + (Math.cos(angle) * reachDegrees) / lonScale,
        Math.min(90, Math.max(-90, point[1] + Math.sin(angle) * reachDegrees)),
      ]);
      if (found) return found;
    }
  }
  return undefined;
}

/** Arestas maiores que isto (em graus) são divididas, para acompanhar a curva da esfera. */
const MAX_EDGE = 4;

/** Só depende dos dois pontos: vizinhos dividem a aresta comum igual, e não sobra fresta. */
function edgeLength(a: LonLat, b: LonLat): number {
  const lonScale = Math.max(Math.cos(a[1] * RAD), Math.cos(b[1] * RAD), 0.1);
  return Math.max(Math.abs(a[0] - b[0]) * lonScale, Math.abs(a[1] - b[1]));
}

/** Divide os triângulos grandes. Acrescenta os pontos novos a `points`; devolve os índices. */
export function subdivide(points: LonLat[], triangles: readonly number[][]): number[] {
  const midpoints = new Map<string, number>();
  const midpoint = (a: number, b: number) => {
    const key = a < b ? `${a}/${b}` : `${b}/${a}`;
    let index = midpoints.get(key);
    if (index === undefined) {
      index = points.length;
      points.push([(points[a][0] + points[b][0]) / 2, (points[a][1] + points[b][1]) / 2]);
      midpoints.set(key, index);
    }
    return index;
  };
  const result: number[] = [];
  const pending = triangles.map((t) => [t[0], t[1], t[2]]);
  for (let triangle = pending.pop(); triangle; triangle = pending.pop()) {
    let [a, b, c] = triangle;
    const ab = edgeLength(points[a], points[b]);
    const bc = edgeLength(points[b], points[c]);
    const ca = edgeLength(points[c], points[a]);
    const longest = Math.max(ab, bc, ca);
    if (longest <= MAX_EDGE) {
      result.push(a, b, c);
      continue;
    }
    if (longest === bc) [a, b, c] = [b, c, a];
    else if (longest === ca) [a, b, c] = [c, a, b];
    const m = midpoint(a, b);
    pending.push([a, m, c], [m, b, c]);
  }
  return result;
}

/** Pontos de um contorno com as arestas longas divididas do mesmo jeito que os triângulos. */
export function densify(line: readonly LonLat[]): LonLat[] {
  const result: LonLat[] = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const parts = 2 ** Math.max(0, Math.ceil(Math.log2(edgeLength(a, b) / MAX_EDGE)));
    for (let k = 1; k <= parts; k++) {
      const t = k / parts;
      result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return result;
}
