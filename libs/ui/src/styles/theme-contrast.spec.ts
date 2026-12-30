import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, 'theme.css'), 'utf8');

/** Cores declaradas no bloco que começa em `selector` (até o próximo comentário de seção ou `}`). */
function colors(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`bloco não encontrado: ${selector}`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries(
    [...block.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]),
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

const themes = {
  escuro: colors('@theme static'),
  claro: colors(":root[data-theme='light']"),
};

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
  ['white', 'brand-strong'],
  ['white', 'success-strong'],
  ['white', 'danger-strong'],
] as const;

describe('cores dos temas', () => {
  it('os dois temas declaram as mesmas cores', () => {
    expect(Object.keys(themes.escuro).length).toBeGreaterThan(0);
    expect(Object.keys(themes.claro)).toEqual(Object.keys(themes.escuro));
  });

  describe.each(Object.entries(themes))('tema %s', (_, theme) => {
    it.each(pairs)('%s sobre %s tem contraste ≥ 4.5:1', (text, background) => {
      const palette: Record<string, string> = { ...theme, white: '#ffffff' };
      expect(contrast(palette[text], palette[background])).toBeGreaterThanOrEqual(4.5);
    });
  });
});
