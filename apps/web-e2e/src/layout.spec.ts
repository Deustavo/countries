import { expect, type Page, test } from '@playwright/test';

// O Chromium sem interface esconde as barras de rolagem; sem isto o teste passaria sem
// testar nada. Roda só no projeto `chromium` (veja playwright.config.mts): em celulares
// a barra flutua sobre o conteúdo e não há espaço a reservar.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** Posição horizontal e largura do título e do conteúdo. */
const horizontalLayout = (page: Page) =>
  page.evaluate(() =>
    ['h1', 'main'].map((selector) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`não encontrado: ${selector}`);
      const { left, width } = element.getBoundingClientRect();
      return { selector, left, width };
    }),
  );

const scrolls = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);

/** Faz o conteúdo passar da altura da tela, ou voltar a caber nela. */
const setTall = (page: Page, tall: boolean) =>
  page.evaluate((value) => {
    document.body.style.minHeight = value ? '300vh' : '';
  }, tall);

test.describe('espaço da barra de rolagem', () => {
  test.use({ viewport: { width: 1000, height: 1000 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Confere que este navegador desenha barras que ocupam espaço.
    const barWidth = await page.evaluate(() => {
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;width:100px;height:100px;overflow-y:scroll';
      document.body.append(box);
      const width = box.offsetWidth - box.clientWidth;
      box.remove();
      return width;
    });
    expect(barWidth).toBeGreaterThan(0);
  });

  test('a barra aparece e some sem mover nada na horizontal', async ({ page }) => {
    expect(await scrolls(page)).toBe(false);
    const before = await horizontalLayout(page);

    await setTall(page, true);
    expect(await scrolls(page)).toBe(true);
    expect(await horizontalLayout(page)).toEqual(before);

    await setTall(page, false);
    expect(await scrolls(page)).toBe(false);
    expect(await horizontalLayout(page)).toEqual(before);
  });

  test('abrir "Escolher bandeiras" não move nada na horizontal', async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    const toggle = page.getByRole('button', { name: /^Escolher bandeiras/ });
    await expect(toggle).toBeVisible();
    expect(await scrolls(page)).toBe(false);
    const before = await horizontalLayout(page);
    await toggle.click();
    await expect.poll(() => scrolls(page)).toBe(true);
    expect(await horizontalLayout(page)).toEqual(before);
  });

  test('páginas com e sem rolagem têm a mesma largura disponível', async ({ page }) => {
    const available = () => page.evaluate(() => document.body.getBoundingClientRect().width);
    expect(await scrolls(page)).toBe(false);
    const withoutScroll = await available();

    await page.goto('/jogos/bandeiras');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await setTall(page, true);
    expect(await scrolls(page)).toBe(true);
    expect(await available()).toBe(withoutScroll);
  });
});
