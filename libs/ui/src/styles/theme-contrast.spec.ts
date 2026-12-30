import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, 'theme.css'), 'utf8');

/** Cores declaradas no bloco que começa em `selector` (até o próximo comentário de seção ou `}`). */
function colors(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`bloco não encontrado: ${selector}`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...block.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => {
      if (!/^#[0-9a-f]{6}$/.test(value)) throw new Error(`cor fora de #rrggbb: ${name}: ${value}`);
      return [name, value];
    }),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const surfaces = {
  'capa escura': colors('@theme static'),
  'capa clara': colors(":root[data-theme='light']"),
  papel: colors("[data-surface='paper']"),
};

/** Paradas do degradê do papel. */
const paperStops = ['paper-a', 'paper-b', 'paper-c'] as const;
/** Declarados em `@theme` e no papel, com os mesmos valores; o tema claro não os repete. */
const paperOnly: readonly string[] = [...paperStops, 'guilloche-a', 'guilloche-b'];

/** [texto, fundo] usados pelos componentes. */
const pairs = [
  ['ink', 'surface'],
  ['ink', 'canvas'],
  ['muted', 'surface'],
  ['muted', 'canvas'],
  ['success-ink', 'surface'],
  ['danger-ink', 'surface'],
  ['brand-ink', 'brand-soft'],
  ['success-ink', 'success-soft'],
  ['danger-ink', 'danger-soft'],
  ['on-brand', 'brand-strong'],
  ['white', 'success-strong'],
  ['white', 'danger-strong'],
] as const;

/** Textos que podem ficar direto sobre o degradê do papel. */
const paperTexts = ['ink', 'muted', 'success-ink', 'danger-ink'] as const;

describe('cores dos temas', () => {
  const { 'capa escura': dark, 'capa clara': light, papel: paper } = surfaces;

  it('os dois temas declaram as mesmas cores, fora as que são só do papel', () => {
    const shared = Object.keys(dark).filter((name) => !paperOnly.includes(name));
    expect(shared.length).toBeGreaterThan(0);
    expect(Object.keys(light)).toEqual(shared);
  });

  it('o papel redefine todas as cores', () => {
    expect(Object.keys(paper)).toEqual(Object.keys(dark));
  });

  it.each(paperOnly)('%s tem o mesmo valor em @theme e no papel', (name) => {
    expect(paper[name]).toBeDefined();
    expect(dark[name]).toBe(paper[name]);
  });

  describe.each(Object.entries(surfaces))('%s', (_, colorsOf) => {
    it.each(pairs)('%s sobre %s tem contraste ≥ 4.5:1', (text, background) => {
      const palette: Record<string, string> = { ...colorsOf, white: '#ffffff' };
      expect(contrast(palette[text], palette[background])).toBeGreaterThanOrEqual(4.5);
    });
  });

  // A base da tecla é decorativa, mas precisa se distinguir da face e do fundo atrás dela.
  describe.each(Object.entries(surfaces))('base das teclas: %s', (_, colorsOf) => {
    it.each(['brand', 'success', 'danger'])('%s-edge é mais escura que a face', (tone) => {
      const [face, edge] = [colorsOf[`${tone}-strong`], colorsOf[`${tone}-edge`]];
      expect(luminance(edge)).toBeLessThan(luminance(face));
      expect(contrast(edge, face)).toBeGreaterThanOrEqual(1.4);
    });

    it.each(['brand', 'success', 'danger'])('%s-edge se distingue do fundo', (tone) => {
      for (const background of ['surface', 'canvas']) {
        expect(contrast(colorsOf[`${tone}-edge`], colorsOf[background])).toBeGreaterThanOrEqual(
          1.2,
        );
      }
    });

    it('a base do botão secundário (ink) se distingue da face e do fundo', () => {
      expect(contrast(colorsOf['ink'], colorsOf['canvas'])).toBeGreaterThanOrEqual(3);
      expect(contrast(colorsOf['ink'], colorsOf['surface'])).toBeGreaterThanOrEqual(3);
    });
  });

  // O axe não calcula contraste sobre degradê: esta é a garantia.
  describe.each(paperStops)('degradê do papel em %s', (stop) => {
    it.each(paperTexts)('%s tem contraste ≥ 4.5:1', (text) => {
      expect(contrast(paper[text], paper[stop])).toBeGreaterThanOrEqual(4.5);
    });
  });
});
