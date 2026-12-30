import { expect, type Page } from '@playwright/test';

/** Partes da cena usadas nos testes; o jogo só a expõe com `window.__exposeGlobe`. */
type Scene = {
  world: { names: Record<string, string> };
  flyTo: (code: string) => void;
  project: (code: string) => { x: number; y: number } | undefined;
};

type MapConfig = {
  prompt?: 'both' | 'flag' | 'name';
  regions?: string[];
  sovereignOnly?: boolean;
  excluded?: string[];
  size?: number | 'endless';
  maxAttempts?: 1 | 2 | 3 | 'unlimited';
};

export const MAP_STORAGE_KEY = 'countries:map-globe:config';

/** Liga o sinalizador que expõe a cena; chame antes de abrir a página. */
export async function exposeGlobe(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __exposeGlobe: boolean }).__exposeGlobe = true;
  });
}

/** Guarda uma configuração antes de a primeira página abrir, uma vez só. */
export async function storeMapConfig(page: Page, custom: MapConfig) {
  await page.addInitScript(
    ([key, value]) => {
      if (sessionStorage.getItem('map-config-stored')) return;
      sessionStorage.setItem('map-config-stored', 'yes');
      localStorage.setItem(key, value);
    },
    [MAP_STORAGE_KEY, JSON.stringify({ version: 1, difficulty: 'custom', custom })],
  );
}

export async function globeReady(page: Page) {
  await expect(page.locator('[data-globe=ready]')).toBeVisible({ timeout: 30_000 });
  // A tela ainda pode estar subindo.
  await page.locator('[data-globe-screen]').evaluate(async (screen) => {
    await Promise.all(screen.getAnimations().map((a) => a.finished));
  });
}

/** Abre uma rodada com a cena exposta. */
export async function openGlobe(page: Page, custom?: MapConfig) {
  await exposeGlobe(page);
  if (custom) await storeMapConfig(page, custom);
  await page.goto('/jogos/mapa');
  await globeReady(page);
}

/** Onde o país está na página, sem mexer no globo; `undefined` se estiver do outro lado. */
export async function whereIs(page: Page, code: string) {
  const point = await page.evaluate(
    (c) => (window as unknown as { __globe: Scene }).__globe.project(c),
    code,
  );
  const box = await page.locator('canvas').boundingBox();
  return point && box ? { x: box.x + point.x, y: box.y + point.y } : undefined;
}

/** Gira até o país (com movimento reduzido, na hora) e devolve onde ele está na página. */
export async function turnTo(page: Page, code: string) {
  await page.evaluate(async (c) => {
    (window as unknown as { __globe: Scene }).__globe.flyTo(c);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, code);
  const point = await whereIs(page, code);
  if (!point) throw new Error(`Não achei ${code} no globo`);
  return point;
}

/** Toca (celular) ou clica no país. */
export async function pickCountry(page: Page, code: string, touch: boolean) {
  const { x, y } = await turnTo(page, code);
  await (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
}

/** Código do país perguntado, pela bandeira. */
export async function askedCode(page: Page) {
  const src = await page.getByRole('img', { name: /^Bandeira/ }).getAttribute('src');
  return (src ?? '').replace('/flags/', '').replace('.svg', '').toUpperCase();
}
