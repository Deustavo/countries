/**
 * Globo em three.js: desenho, câmera e gestos. Não sabe nada do jogo: recebe cores por país e
 * avisa qual foi tocado. Só desenha quando algo muda, para poupar bateria.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  Mesh,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  ShapeUtils,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { mesh } from 'topojson-client';
import {
  type AreaState,
  BORDER,
  HOVER,
  LAND,
  OCEAN,
  SELECTED_OUTLINE,
  STATE_COLORS,
  UNCLAIMED,
} from './colors';
import {
  densify,
  type LonLat,
  parseWorld,
  pickArea,
  subdivide,
  toLonLat,
  toVec3,
  unwrapLine,
  type World,
  type WorldFile,
} from './geo';

export type GlobeSceneOptions = {
  /**
   * Países do conjunto da rodada: ganham marcador quando ficam pequenos demais na tela. Os outros só
   * o têm enquanto estão destacados (escolhidos por engano); sem ele, o destaque não se veria.
   */
  markerCodes: ReadonlySet<string>;
  /** Consultado a cada movimento: o usuário pode mudar a preferência com o jogo aberto. */
  reducedMotion: () => boolean;
  /** País tocado; `time` em ms, na escala de `performance.now()`. */
  onPick: (area: { code: string; name: string }, time: number) => void;
  /** O navegador descartou o desenho (ex.: falta de memória): a cena precisa ser recriada. */
  onLost: () => void;
};

const FOV = 30;
const HALF_FOV_TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
const RAD = Math.PI / 180;
const MIN_ALTITUDE = 0.05;
/** País menor que isto na tela (px) mostra marcador. */
const MARKER_BELOW = 12;
const HIDDEN_SIZE = 1e6;
const MAX_LAT = 85;
/** Largura (px) do contorno do país selecionado; as fronteiras têm 1. */
const SELECTED_WIDTH = 3.5;

const shade = /* glsl */ `
  // Sombreado preso à câmera: escurece a borda e dá volume sem luz de verdade.
  float shade(vec3 p, vec3 eye) { return 0.62 + 0.38 * smoothstep(0.0, 0.75, dot(normalize(p), normalize(eye - p))); }
`;

const surfaceVertex = /* glsl */ `
  attribute vec3 tint;
  varying vec3 vTint;
  ${shade}
  void main() {
    vTint = tint * shade(position, cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const surfaceFragment = /* glsl */ `
  varying vec3 vTint;
  void main() { gl_FragColor = vec4(vTint, 1.0); }
`;
const markerVertex = /* glsl */ `
  attribute vec3 tint;
  attribute float size;
  attribute float selected;
  uniform float pixelsPerRadian;
  uniform float pixelRatio;
  varying vec3 vTint;
  varying float vSelected;
  void main() {
    vTint = tint;
    vSelected = selected;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    bool behind = dot(position, cameraPosition) < 1.0;
    bool large = size * pixelsPerRadian > ${MARKER_BELOW.toFixed(1)};
    gl_PointSize = (selected > 0.5 ? 21.0 : 13.0) * pixelRatio;
    // Fora do volume visível: o ponto não é desenhado.
    if (behind || large) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;
const markerFragment = /* glsl */ `
  varying vec3 vTint;
  varying float vSelected;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    vec3 dark = vec3(0.11, 0.2, 0.27);
    vec3 ring = vSelected < 0.5 || d > 0.86 ? dark : vec3(1.0);
    gl_FragColor = vec4(d > (vSelected > 0.5 ? 0.58 : 0.68) ? ring : vTint, 1.0);
  }
`;

/** Bytes sRGB: os shaders gravam a cor como está, sem conversão. */
function bytes(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

type Range = { start: number; count: number };
/** `lift`: quantos px o globo sobe na tela, para centralizar um país acima do painel. */
type View = { lon: number; lat: number; altitude: number; lift: number };
type Pointer = { x: number; y: number };
type Marker = { code: string; center: LonLat; size: number; color: string };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const shortestTurn = (degrees: number) => degrees - 360 * Math.round(degrees / 360);

export class GlobeScene {
  readonly world: World;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.01, 10);
  private readonly land: BufferGeometry;
  private readonly landRanges: (Range & { code: string; color: string })[] = [];
  /** De todos os países; `isMarked` diz quais podem aparecer. */
  private readonly markers: Marker[] = [];
  private readonly markerGeometry = new BufferGeometry();
  private readonly markerMaterial: ShaderMaterial;
  private readonly abort = new AbortController();
  private readonly resizeObserver: ResizeObserver;

  private view: View = { lon: -30, lat: 5, altitude: 3, lift: 0 };
  private fitAltitude = 3;
  private width = 1;
  private height = 1;
  private frame = 0;
  private flight?: { from: View; to: View; start: number; duration: number };
  private spin?: { lon: number; lat: number; time: number };
  private states = new Map<string, AreaState>();
  private hovered?: string;
  private readonly outline: LineSegments2;
  private outlined?: string;

  private readonly pointers = new Map<number, Pointer>();
  private gesture?: { x: number; y: number; moved: boolean; multi: boolean };
  private trail: { x: number; y: number; time: number }[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly file: WorldFile,
    private readonly options: GlobeSceneOptions,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.world = parseWorld(file);

    this.scene.add(this.createOcean());
    this.land = this.createLand();
    this.scene.add(this.createBorders());
    this.outline = this.createOutline();
    this.markerMaterial = this.createMarkers();

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    this.view.altitude = this.fitAltitude;
    this.listen();
  }

  dispose() {
    this.abort.abort();
    this.resizeObserver.disconnect();
    cancelAnimationFrame(this.frame);
    this.scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof LineSegments || object instanceof Points) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    this.renderer.dispose();
    // Os navegadores limitam quantos desenhos 3D existem ao mesmo tempo, e uma rodada nova cria outro.
    if (!this.canvas.isConnected) this.renderer.forceContextLoss();
  }

  // ---- Comandos ----

  setStates(states: ReadonlyMap<string, AreaState>) {
    this.states = new Map(states);
    this.hovered = undefined;
    this.paint();
  }

  zoomBy(factor: number) {
    const altitude = this.clampAltitude((this.flight?.to ?? this.view).altitude * factor);
    this.animateTo({ ...(this.flight?.to ?? this.view), altitude }, 220);
  }

  /**
   * Gira até o país, com zoom suficiente para reconhecê-lo sem perder os vizinhos de vista, e o põe no
   * centro da parte livre do globo. `covered`: altura (px) coberta embaixo, pelo painel de feedback.
   */
  flyTo(code: string, covered = 0) {
    const area = this.findArea(code);
    if (!area) return;
    const [lon, lat] = area.center;
    const altitude = clamp(area.size * 7, 0.25, this.fitAltitude);
    this.animateTo({ lon, lat: clamp(lat, -MAX_LAT, MAX_LAT), altitude, lift: covered / 2 }, 900);
  }

  /** Sobe o globo se o país estiver na parte coberta embaixo; não gira nem muda o zoom. */
  uncover(code: string, covered: number) {
    const point = this.project(code);
    if (point && point.y > this.height - covered)
      this.animateTo({ ...this.view, lift: covered }, 300);
  }

  /** Volta ao globo inteiro, no meio da tela. */
  resetZoom() {
    this.animateTo({ ...this.view, altitude: this.fitAltitude, lift: 0 }, 600);
  }

  turn(lon: number, lat: number) {
    const scale = Math.min(1, this.view.altitude) * 12;
    const from = this.flight?.to ?? this.view;
    this.animateTo(
      { ...from, lon: from.lon + lon * scale, lat: clamp(from.lat + lat * scale, -85, 85) },
      180,
    );
  }

  /** Escolhe o que está no centro (uso pelo teclado). */
  pickCenter(time: number) {
    // Uma seta logo antes já mudou a vista, mas a câmera só a acompanharia no próximo quadro.
    this.updateCamera();
    this.pick(this.pickAt(this.width / 2, this.height / 2, false), time);
  }

  /** Posição do país na tela, em px do canvas; `undefined` se estiver do outro lado. */
  project(code: string): Pointer | undefined {
    const area = this.findArea(code);
    if (!area) return undefined;
    const position = new Vector3(...toVec3(area.center));
    if (position.dot(this.camera.position) < 1) return undefined;
    position.project(this.camera);
    return { x: ((position.x + 1) / 2) * this.width, y: ((1 - position.y) / 2) * this.height };
  }

  // ---- Construção ----

  private createOcean() {
    const geometry = new SphereGeometry(1, 128, 64);
    const count = geometry.getAttribute('position').count;
    const tint = new Uint8Array(count * 3);
    for (let i = 0; i < count; i++) tint.set(bytes(OCEAN), i * 3);
    geometry.setAttribute('tint', new BufferAttribute(tint, 3, true));
    // Um pouco menor que 1, para esconder só as linhas do outro lado.
    geometry.scale(0.998, 0.998, 0.998);
    return new Mesh(
      geometry,
      new ShaderMaterial({ vertexShader: surfaceVertex, fragmentShader: surfaceFragment }),
    );
  }

  private createLand() {
    const positions: number[] = [];
    const indices: number[] = [];
    const usedColors = this.colorAreas();
    this.world.areas.forEach((area, areaIndex) => {
      const start = positions.length / 3;
      for (const { outer, holes } of area.shapes) {
        const points = [...outer, ...holes.flat()];
        const vectors = (ring: LonLat[]) => ring.map(([x, y]) => new Vector2(x, y));
        const base = positions.length / 3;
        const triangles = ShapeUtils.triangulateShape(vectors(outer), holes.map(vectors));
        const divided = subdivide(points, triangles);
        for (const point of points) positions.push(...toVec3(point));
        for (let i = 0; i < divided.length; i += 3) {
          const [a, b, c] = [divided[i], divided[i + 1], divided[i + 2]];
          const cross =
            (points[b][0] - points[a][0]) * (points[c][1] - points[a][1]) -
            (points[c][0] - points[a][0]) * (points[b][1] - points[a][1]);
          // Anti-horário visto de fora: a face de trás some sozinha, sem depender do z-buffer.
          if (cross >= 0) indices.push(base + a, base + b, base + c);
          else indices.push(base + a, base + c, base + b);
        }
      }
      const color = area.code ? usedColors[areaIndex] : UNCLAIMED;
      const count = positions.length / 3 - start;
      if (count > 0) this.landRanges.push({ code: area.code, start, count, color });
      if (area.code && this.isMainArea(area.code, areaIndex)) {
        const { code, center, size } = area;
        this.markers.push({ code, center, size, color });
      }
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    geometry.setAttribute('tint', new BufferAttribute(new Uint8Array(positions.length), 3, true));
    geometry.setIndex(indices);
    const land = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader: surfaceVertex,
        fragmentShader: surfaceFragment,
        depthTest: false,
        depthWrite: false,
      }),
    );
    land.renderOrder = 1;
    this.scene.add(land);
    return geometry;
  }

  /** Um código pode ter mais de uma área no mapa (Somália, Chipre): a maior é a principal. */
  private isMainArea(code: string, index: number) {
    const { areas } = this.world;
    return !areas.some((a, i) => i !== index && a.code === code && a.size > areas[index].size);
  }

  /** Cores do mapa político: evita repetir a cor das áreas mais próximas. */
  private colorAreas(): string[] {
    const { areas } = this.world;
    const colors: string[] = [];
    const vectors = areas.map((a) => new Vector3(...toVec3(a.center)));
    areas.forEach((area, index) => {
      const same = colors.findIndex((_, i) => area.code && areas[i].code === area.code);
      if (same >= 0) {
        colors.push(colors[same]);
        return;
      }
      // Distância descontada do tamanho, ao já pintado mais próximo de cada cor: fica a mais longe.
      const distance = LAND.map((color) =>
        colors.reduce(
          (min, used, i) =>
            used === color
              ? Math.min(min, vectors[i].distanceTo(vectors[index]) - areas[i].size / 2)
              : min,
          Infinity,
        ),
      );
      colors.push(LAND[distance.indexOf(Math.max(...distance))]);
    });
    return colors;
  }

  /** Trechos de reta sobre a esfera, dois pontos por trecho. `mesh` devolve cada fronteira uma vez só. */
  private segments(include?: Parameters<typeof mesh>[2]): number[] {
    const { topology } = this.file;
    const { coordinates } = mesh(topology, topology.objects.countries, include);
    const positions: number[] = [];
    for (const line of coordinates) {
      const points = densify(unwrapLine(line));
      for (let i = 1; i < points.length; i++) {
        positions.push(...toVec3(points[i - 1]), ...toVec3(points[i]));
      }
    }
    return positions;
  }

  private createBorders() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.segments()), 3));
    const lines = new LineSegments(
      geometry,
      new ShaderMaterial({
        uniforms: { color: { value: new Color().setRGB(...unit(BORDER)) } },
        vertexShader:
          'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }',
        depthWrite: false,
      }),
    );
    lines.renderOrder = 2;
    return lines;
  }

  /** Contorno grosso do país selecionado: o WebGL só desenha linhas de 1 px, daí `LineSegments2`. */
  private createOutline() {
    const material = new LineMaterial({ linewidth: SELECTED_WIDTH, depthWrite: false });
    // Os outros shaders gravam a cor como está; este converte de linear para sRGB.
    material.color.set(SELECTED_OUTLINE);
    const outline = new LineSegments2(new LineSegmentsGeometry(), material);
    outline.renderOrder = 2.5;
    outline.visible = false;
    outline.frustumCulled = false;
    this.scene.add(outline);
    return outline;
  }

  private updateOutline() {
    const selected = [...this.states].find(([, state]) => state === 'selected')?.[0];
    if (selected === this.outlined) return;
    this.outlined = selected;
    // Só a borda de fora: o país pode ter mais de uma área no mapa (Somália).
    const isSelected = (geometry: object) =>
      (geometry as { properties?: { code: string } }).properties?.code === selected;
    const positions = selected
      ? this.segments((a, b) => (a === b ? isSelected(a) : isSelected(a) !== isSelected(b)))
      : [];
    // Sem contorno no mapa (Tuvalu), só o marcador muda.
    this.outline.visible = positions.length > 0;
    if (positions.length === 0) return;
    this.outline.geometry.dispose();
    this.outline.geometry = new LineSegmentsGeometry().setPositions(positions);
  }

  private createMarkers() {
    const count = this.markers.length;
    const positions = new Float32Array(this.markers.flatMap((m) => toVec3(m.center)));
    this.markerGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    this.markerGeometry.setAttribute(
      'tint',
      new BufferAttribute(new Uint8Array(count * 3), 3, true),
    );
    this.markerGeometry.setAttribute('size', new BufferAttribute(new Float32Array(count), 1));
    this.markerGeometry.setAttribute('selected', new BufferAttribute(new Float32Array(count), 1));
    const material = new ShaderMaterial({
      uniforms: {
        pixelsPerRadian: { value: 1 },
        pixelRatio: { value: this.renderer.getPixelRatio() },
      },
      vertexShader: markerVertex,
      fragmentShader: markerFragment,
      depthTest: false,
      depthWrite: false,
    });
    const points = new Points(this.markerGeometry, material);
    points.renderOrder = 3;
    points.frustumCulled = false;
    this.scene.add(points);
    this.paint();
    return material;
  }

  /** Países que têm marcador quando ficam pequenos na tela. */
  markedCodes(): string[] {
    return this.markers.filter((m) => this.isMarked(m)).map((m) => m.code);
  }

  private isMarked({ code }: Marker) {
    return this.options.markerCodes.has(code) || this.states.has(code);
  }

  // ---- Desenho ----

  private colorOf(code: string, base: string) {
    const state = code && this.states.get(code);
    if (state) return STATE_COLORS[state];
    return code && code === this.hovered ? HOVER : base;
  }

  private paint() {
    const land = this.land.getAttribute('tint') as BufferAttribute;
    for (const { code, start, count, color } of this.landRanges) {
      const rgb = bytes(this.colorOf(code, color));
      for (let i = start; i < start + count; i++) land.array.set(rgb, i * 3);
    }
    land.needsUpdate = true;
    const markers = this.markerGeometry.getAttribute('tint') as BufferAttribute;
    this.markers.forEach(({ code, color }, i) => {
      markers.array.set(bytes(this.colorOf(code, color)), i * 3);
    });
    markers.needsUpdate = true;
    const selected = this.markerGeometry.getAttribute('selected') as BufferAttribute;
    const sizes = this.markerGeometry.getAttribute('size') as BufferAttribute;
    this.markers.forEach((marker, i) => {
      selected.array[i] = this.states.get(marker.code) === 'selected' ? 1 : 0;
      // Grande demais para ter marcador: o shader não desenha.
      sizes.array[i] = this.isMarked(marker) ? marker.size : HIDDEN_SIZE;
    });
    selected.needsUpdate = true;
    sizes.needsUpdate = true;
    this.updateOutline();
    this.requestFrame();
  }

  private resize() {
    this.width = Math.max(1, this.canvas.clientWidth);
    this.height = Math.max(1, this.canvas.clientHeight);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    const wasFitted = this.view.altitude >= this.fitAltitude - 1e-6;
    // O globo inteiro cabe no menor lado, com uma folga de 6%.
    const halfAngle = Math.atan(HALF_FOV_TAN * Math.min(1, this.camera.aspect) * 0.94);
    this.fitAltitude = 1 / Math.sin(halfAngle) - 1;
    this.view.altitude = wasFitted ? this.fitAltitude : this.clampAltitude(this.view.altitude);
    this.render();
  }

  private requestFrame() {
    if (!this.frame) this.frame = requestAnimationFrame((time) => this.tick(time));
  }

  private tick(time: number) {
    this.frame = 0;
    if (this.flight) {
      const { from, to, start, duration } = this.flight;
      const t = clamp((time - start) / duration, 0, 1);
      const eased = 1 - (1 - t) ** 3;
      this.view = {
        lon: from.lon + (to.lon - from.lon) * eased,
        lat: from.lat + (to.lat - from.lat) * eased,
        // Em escala logarítmica, o zoom parece constante.
        altitude: from.altitude * (to.altitude / from.altitude) ** eased,
        lift: from.lift + (to.lift - from.lift) * eased,
      };
      if (t === 1) this.flight = undefined;
      this.requestFrame();
    } else if (this.spin) {
      const elapsed = Math.min(50, time - this.spin.time);
      const decay = Math.exp(-elapsed / 280);
      this.view.lon += this.spin.lon * elapsed;
      this.view.lat = clamp(this.view.lat + this.spin.lat * elapsed, -MAX_LAT, MAX_LAT);
      this.spin = { lon: this.spin.lon * decay, lat: this.spin.lat * decay, time };
      const speed = Math.hypot(this.spin.lon, this.spin.lat) * RAD * this.pixelsPerRadian;
      if (speed < 0.01) this.spin = undefined;
      this.requestFrame();
    }
    this.render();
  }

  private updateCamera() {
    const distance = 1 + this.view.altitude;
    this.camera.position.set(...toVec3([this.view.lon, this.view.lat], distance));
    this.camera.lookAt(0, 0, 0);
    this.camera.near = this.view.altitude * 0.5;
    this.camera.far = distance;
    this.camera.setViewOffset(this.width, this.height, 0, this.view.lift, this.width, this.height);
    this.camera.updateMatrixWorld();
  }

  private render() {
    this.updateCamera();
    if (!this.markerMaterial) return;
    this.markerMaterial.uniforms['pixelsPerRadian'].value = this.pixelsPerRadian;
    this.renderer.render(this.scene, this.camera);
  }

  // ---- Câmera ----

  /** Quantos px ocupa um radiano da superfície, no centro da tela. */
  private get pixelsPerRadian() {
    return this.height / 2 / (HALF_FOV_TAN * this.view.altitude);
  }

  private findArea(code: string) {
    return this.world.areas.find((a, i) => a.code === code && this.isMainArea(code, i));
  }

  private clampAltitude(altitude: number) {
    return clamp(altitude, MIN_ALTITUDE, this.fitAltitude);
  }

  private animateTo(target: View, duration: number) {
    this.spin = undefined;
    const to = { ...target, lon: this.view.lon + shortestTurn(target.lon - this.view.lon) };
    if (this.options.reducedMotion()) {
      this.view = to;
      this.flight = undefined;
    } else {
      this.flight = { from: { ...this.view }, to, start: performance.now(), duration };
    }
    this.requestFrame();
  }

  private lonLatAt(x: number, y: number): LonLat | undefined {
    const direction = new Vector3((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0.5)
      .unproject(this.camera)
      .sub(this.camera.position)
      .normalize();
    const origin = this.camera.position;
    const b = origin.dot(direction);
    const discriminant = b * b - (origin.lengthSq() - 1);
    if (discriminant < 0) return undefined;
    const hit = direction.multiplyScalar(-b - Math.sqrt(discriminant)).add(origin);
    return toLonLat([hit.x, hit.y, hit.z]);
  }

  private rotateByPixels(dx: number, dy: number) {
    const degrees = 1 / (this.pixelsPerRadian * RAD);
    const lonScale = Math.max(0.25, Math.cos(this.view.lat * RAD));
    this.view.lon -= (dx * degrees) / lonScale;
    this.view.lat = clamp(this.view.lat + dy * degrees, -MAX_LAT, MAX_LAT);
  }

  /** Zoom que mantém parado o ponto sob o cursor ou entre os dedos. */
  private zoomAt(x: number, y: number, factor: number) {
    const before = this.lonLatAt(x, y);
    this.view.altitude = this.clampAltitude(this.view.altitude * factor);
    this.updateCamera();
    const after = before && this.lonLatAt(x, y);
    if (before && after && this.view.altitude < this.fitAltitude) {
      this.view.lon += clamp(shortestTurn(before[0] - after[0]), -20, 20);
      this.view.lat = clamp(this.view.lat + before[1] - after[1], -MAX_LAT, MAX_LAT);
    }
  }

  private pickAt(x: number, y: number, touch: boolean) {
    const point = this.lonLatAt(x, y);
    if (!point) return undefined;
    const scale = this.pixelsPerRadian;
    return pickArea(this.world, point, {
      markers: this.markers.filter((m) => this.isMarked(m) && m.size * scale <= MARKER_BELOW),
      landTolerance: (touch ? 10 : 7) / scale,
      seaTolerance: (touch ? 22 : 10) / scale,
    });
  }

  private pick(code: string | undefined, time: number) {
    if (code) this.options.onPick({ code, name: this.world.names[code] ?? code }, time);
  }

  // ---- Gestos ----

  private listen() {
    const { canvas } = this;
    const { signal } = this.abort;
    canvas.addEventListener('webglcontextlost', () => this.options.onLost(), { signal });

    const at = (event: MouseEvent): Pointer => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    canvas.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        const point = at(event);
        this.pointers.set(event.pointerId, point);
        this.flight = undefined;
        this.spin = undefined;
        if (this.pointers.size === 1) this.gesture = { ...point, moved: false, multi: false };
        else if (this.gesture) this.gesture.multi = true;
        this.trail = [];
      },
      { signal },
    );

    canvas.addEventListener(
      'pointermove',
      (event) => {
        const point = at(event);
        const previous = this.pointers.get(event.pointerId);
        if (!previous || !this.gesture) {
          if (event.pointerType === 'mouse') this.hover(point);
          return;
        }
        if (this.pointers.size >= 2) {
          const other = [...this.pointers].find(([id]) => id !== event.pointerId)?.[1];
          this.pointers.set(event.pointerId, point);
          if (!other) return;
          const before = Math.hypot(previous.x - other.x, previous.y - other.y);
          const after = Math.hypot(point.x - other.x, point.y - other.y);
          // Cada dedo move o centro da pinça pela metade do que andou.
          this.rotateByPixels((point.x - previous.x) / 2, (point.y - previous.y) / 2);
          this.updateCamera();
          if (before > 0 && after > 0) {
            this.zoomAt((point.x + other.x) / 2, (point.y + other.y) / 2, before / after);
          }
          this.requestFrame();
          return;
        }
        const slack = event.pointerType === 'mouse' ? 4 : 9;
        const { gesture } = this;
        if (!gesture.moved && Math.hypot(point.x - gesture.x, point.y - gesture.y) < slack) return;
        gesture.moved = true;
        this.setHovered(undefined);
        this.pointers.set(event.pointerId, point);
        this.rotateByPixels(point.x - previous.x, point.y - previous.y);
        this.trail.push({ ...point, time: event.timeStamp });
        this.requestFrame();
      },
      { signal },
    );

    const release = (event: PointerEvent) => {
      if (!this.pointers.delete(event.pointerId) || this.pointers.size > 0) return;
      const { gesture } = this;
      this.gesture = undefined;
      if (!gesture || event.type === 'pointercancel') return;
      if (!gesture.moved && !gesture.multi) {
        const { x, y } = at(event);
        // A hora do toque, e não a de agora: num aparelho lento, um toque duplo pareceria dois.
        this.pick(this.pickAt(x, y, event.pointerType !== 'mouse'), event.timeStamp);
      } else if (!gesture.multi) {
        this.startSpin(event.timeStamp);
      }
    };
    canvas.addEventListener('pointerup', release, { signal });
    canvas.addEventListener('pointercancel', release, { signal });
    canvas.addEventListener('pointerleave', () => this.setHovered(undefined), { signal });

    canvas.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        this.flight = undefined;
        this.spin = undefined;
        const lines = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
        // A pinça do trackpad chega como roda com Ctrl, em passos bem menores.
        const speed = event.ctrlKey ? 0.01 : 0.0016;
        const { x, y } = at(event);
        this.zoomAt(x, y, Math.exp(clamp(event.deltaY * lines, -240, 240) * speed));
        this.requestFrame();
      },
      { signal, passive: false },
    );
  }

  /** Continua girando com a velocidade dos últimos 100 ms do arrasto. */
  private startSpin(now: number) {
    const recent = this.trail.filter((p) => now - p.time < 100);
    if (this.options.reducedMotion() || recent.length < 2) return;
    const [first, last] = [recent[0], recent[recent.length - 1]];
    const elapsed = Math.max(16, last.time - first.time);
    const degrees = 1 / (this.pixelsPerRadian * RAD);
    const lonScale = Math.max(0.25, Math.cos(this.view.lat * RAD));
    this.spin = {
      lon: (-(last.x - first.x) / elapsed) * (degrees / lonScale),
      lat: ((last.y - first.y) / elapsed) * degrees,
      time: performance.now(),
    };
    this.requestFrame();
  }

  private hover({ x, y }: Pointer) {
    this.setHovered(this.pickAt(x, y, false));
  }

  private setHovered(code: string | undefined) {
    if (code === this.hovered) return;
    this.hovered = code;
    this.canvas.style.cursor = code ? 'pointer' : 'grab';
    this.paint();
  }
}

function unit(hex: string): [number, number, number] {
  const [r, g, b] = bytes(hex);
  return [r / 255, g / 255, b / 255];
}
