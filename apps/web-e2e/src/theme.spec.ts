import { expect, type Page, test } from '@playwright/test';
import { mockPlayers } from './match-api';

const DARK = 'rgb(32, 44, 76)';
const LIGHT = 'rgb(211, 219, 232)';
const STORAGE_KEY = 'countries:theme';

const toggle = (page: Page) => page.getByRole('switch', { name: 'Tema escuro' });
const html = (page: Page) => page.locator('html');

/** Guarda um valor de tema antes de a página carregar. */
const storeTheme = (page: Page, value: string) =>
  page.addInitScript(([key, theme]) => localStorage.setItem(key, theme), [STORAGE_KEY, value]);

/** Cores calculadas do papel: fundo e texto da folha, e o degradê da camada decorativa. */
const paperColors = (page: Page) =>
  page
    .locator('[data-surface="paper"]')
    .first()
    .evaluate((paper) => {
      const layer = paper.querySelector(':scope > [aria-hidden="true"]');
      if (!layer) throw new Error('camada decorativa do papel não encontrada');
      const { backgroundColor, color } = getComputedStyle(paper);
      return { backgroundColor, color, gradient: getComputedStyle(layer).backgroundImage };
    });

/**
 * Aciona o botão até ele chegar ao estado pedido. Logo após carregar, a primeira ação pode
 * ocorrer antes de o React hidratar a página e se perder.
 */
async function switchDark(page: Page, dark: boolean, act = () => toggle(page).click()) {
  await expect(async () => {
    if ((await toggle(page).getAttribute('aria-checked')) !== String(dark)) await act();
    await expect(toggle(page)).toHaveAttribute('aria-checked', String(dark), { timeout: 500 });
  }).toPass({ timeout: 10_000 });
}

test.describe('tema do site', () => {
  // O escuro é o padrão mesmo com o sistema no modo claro.
  test.use({ colorScheme: 'light' });

  test('a primeira visita é no escuro, na página inicial e no jogo', async ({ page }) => {
    await page.goto('/');
    await expect(html(page)).toHaveCSS('background-color', DARK);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
    await page.goto('/jogos/bandeiras');
    await expect(html(page)).toHaveCSS('background-color', DARK);
  });

  test('um valor guardado inválido cai no escuro', async ({ page }) => {
    await storeTheme(page, 'azul');
    await page.goto('/');
    await expect(html(page)).toHaveCSS('background-color', DARK);
  });

  test('o botão alterna o tema nos dois sentidos', async ({ page }) => {
    await page.goto('/');
    await switchDark(page, false);
    await expect(html(page)).toHaveCSS('background-color', LIGHT);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    await switchDark(page, true);
    await expect(html(page)).toHaveCSS('background-color', DARK);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true');
  });

  test('o botão funciona pelo teclado', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(toggle(page)).toBeFocused();
    await expect(toggle(page)).toHaveCSS('outline-style', 'solid');
    await switchDark(page, false, () => page.keyboard.press('Space'));
    await expect(html(page)).toHaveCSS('background-color', LIGHT);
    await switchDark(page, true, () => page.keyboard.press('Enter'));
    await expect(html(page)).toHaveCSS('background-color', DARK);
  });

  test('o claro é lembrado ao recarregar e vale no jogo', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    // Sem a API, a consulta que falha também apareceria no console.
    await mockPlayers(page);

    await page.goto('/');
    await switchDark(page, false);
    await expect(html(page)).toHaveCSS('background-color', LIGHT);

    await page.reload();
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'false');
    await expect(html(page)).toHaveCSS('background-color', LIGHT);

    // Pelo link (navegação no cliente) e recarregando a própria página do jogo.
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(html(page)).toHaveCSS('background-color', LIGHT);
    await page.reload();
    await expect(page.getByRole('button').first()).toBeVisible();
    await expect(html(page)).toHaveCSS('background-color', LIGHT);

    // Inclui divergências de hidratação, que o React registra no console.
    expect(errors).toEqual([]);
  });

  for (const { name, path } of [
    { name: 'configuração', path: '/jogos/bandeiras/configurar' },
    { name: 'pergunta', path: '/jogos/bandeiras' },
  ]) {
    test(`o papel é igual nos dois temas, e só a capa muda: ${name}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(html(page)).toHaveCSS('background-color', DARK);
      const dark = await paperColors(page);
      expect(dark.gradient).toContain('linear-gradient');

      await storeTheme(page, 'light');
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(html(page)).toHaveCSS('background-color', LIGHT);
      expect(await paperColors(page)).toEqual(dark);
    });
  }

  test('o claro guardado já vem no HTML inicial, sem depender do JavaScript do site', async ({
    page,
  }) => {
    // Sem os arquivos .js, só o script inline do <head> pode aplicar o tema.
    await page.route(/\.js(\?|$)/, (route) => route.abort());
    await storeTheme(page, 'light');
    await page.goto('/');
    await expect(html(page)).toHaveCSS('background-color', LIGHT);
    await expect(toggle(page)).toHaveAttribute('aria-checked', 'true'); // não hidratou
  });

  test('com o armazenamento bloqueado, o tema ainda muda na página', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('bloqueado', 'SecurityError');
        },
      });
    });
    await page.goto('/');
    await expect(html(page)).toHaveCSS('background-color', DARK);
    await switchDark(page, false);
    await expect(html(page)).toHaveCSS('background-color', LIGHT);
    expect(errors).toEqual([]);
  });
});
