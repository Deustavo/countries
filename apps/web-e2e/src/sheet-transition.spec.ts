import { expect, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

const question = (page: Page) =>
  page.getByRole('heading', { name: 'Qual é o país desta bandeira?' });
const dialog = (page: Page) => page.getByRole('alertdialog', { name: 'Abandonar a rodada?' });
const exitButton = (page: Page) => page.getByRole('button', { name: 'Sair da rodada' });

type Sample = { screen: string; top: number; pageHeight: number };

/**
 * Registra, a cada quadro, a tela mostrada e a altura da folha. Fica no `sessionStorage`,
 * para sobreviver à troca de página.
 */
async function recordSheet(page: Page) {
  await page.addInitScript(() => {
    const sample = () => {
      const sheet = document.querySelector('[data-game-sheet]');
      if (sheet) {
        const samples = JSON.parse(sessionStorage.getItem('sheet') ?? '[]');
        samples.push({
          screen: sheet.querySelector('h1')?.textContent ?? 'carregando',
          top: sheet.getBoundingClientRect().top / innerHeight,
          pageHeight: document.documentElement.scrollHeight - innerHeight,
        });
        sessionStorage.setItem('sheet', JSON.stringify(samples));
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

/** Devolve os quadros registrados e recomeça o registro. */
const takeSamples = (page: Page) =>
  page.evaluate(() => {
    const samples = JSON.parse(sessionStorage.getItem('sheet') ?? '[]');
    sessionStorage.setItem('sheet', '[]');
    return samples as Sample[];
  });

const tops = (samples: Sample[], screen?: string) =>
  samples.filter((s) => !screen || s.screen.includes(screen)).map((s) => s.top);
const isSorted = (values: number[]) => values.every((v, i) => i === 0 || v >= values[i - 1]);

function expectRise(values: number[]) {
  expect(values.some((top) => top > 0 && top < 1)).toBe(true);
  expect(isSorted(values.toReversed())).toBe(true);
  expect(values.at(-1)).toBe(0);
}

function expectDrop(values: number[]) {
  expect(values[0]).toBe(0);
  expect(values.some((top) => top > 0 && top < 1)).toBe(true);
  expect(isSorted(values)).toBe(true);
  expect(Math.max(...values)).toBeGreaterThan(0.8);
}

test.describe('folha do jogo', () => {
  test.beforeEach(({ page }) => storeGameConfig(page));

  test('sobe uma vez só ao abrir a rodada, sem criar rolagem', async ({ page }) => {
    await recordSheet(page);
    await page.goto('/jogos/bandeiras');
    await expect(question(page)).toBeFocused();
    await sheetOpened(page);
    const samples = await takeSamples(page);
    expectRise(tops(samples));
    expect(Math.max(...samples.map((s) => s.pageHeight))).toBe(samples.at(-1)?.pageHeight);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('"Começar": a configuração desce, e só depois a pergunta sobe', async ({ page }) => {
    await recordSheet(page);
    await page.goto('/jogos/bandeiras/configurar');
    await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
    await sheetOpened(page);
    await takeSamples(page);
    await page.getByRole('button', { name: 'Começar' }).click();
    await expect(question(page)).toBeFocused();
    await sheetOpened(page);
    const samples = await takeSamples(page);
    expectDrop(tops(samples, 'Configure'));
    expectRise(tops(samples, 'Qual é'));
  });

  test('sair pela configuração: a folha desce antes de a página inicial abrir', async ({
    page,
  }) => {
    await recordSheet(page);
    await page.goto('/jogos/bandeiras/configurar');
    await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
    await sheetOpened(page);
    await takeSamples(page);
    await page.getByRole('link', { name: 'Sair do jogo' }).click();
    await expect(page).toHaveURL(/\/$/);
    expectDrop(tops(await takeSamples(page)));
  });

  test('voltar pelo navegador depois de sair mostra a folha', async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await page.getByRole('link', { name: 'Sair do jogo' }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goBack();
    await expect(page.getByRole('button', { name: 'Começar' })).toBeInViewport();
  });

  test.describe('com movimento reduzido', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('as telas trocam sem animação', async ({ page }) => {
      await recordSheet(page);
      await page.goto('/jogos/bandeiras/configurar');
      await page.getByRole('button', { name: 'Começar' }).click();
      await expect(question(page)).toBeFocused();
      const moving = tops(await takeSamples(page)).filter((top) => top > 0 && top < 1);
      expect(moving).toEqual([]);
    });
  });
});

test.describe('confirmação ao sair da rodada', () => {
  test.beforeEach(async ({ page }) => {
    await storeGameConfig(page);
    await page.goto('/jogos/bandeiras');
    await expect(question(page)).toBeFocused();
    await exitButton(page).click();
    await expect(dialog(page)).toBeVisible();
  });

  test('"Continuar jogando" mantém a rodada', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Continuar jogando' })).toBeFocused();
    // Os atalhos da rodada não valem com a janela aberta.
    await page.keyboard.press('1');
    await page.getByRole('button', { name: 'Continuar jogando' }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(exitButton(page)).toBeFocused();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
  });

  test('Esc fecha a janela e mantém a rodada', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(exitButton(page)).toBeFocused();
    await expect(question(page)).toBeVisible();
    // Abre de novo depois de fechada pelo Esc.
    await exitButton(page).click();
    await expect(dialog(page)).toBeVisible();
  });

  test('"Abandonar rodada" volta à página inicial', async ({ page }) => {
    await page.getByRole('button', { name: 'Abandonar rodada' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: 'Bandeiras do mundo' })).toBeVisible();
  });

  test('cabe em 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(page.getByRole('button', { name: 'Abandonar rodada' })).toBeInViewport({
      ratio: 1,
    });
    const box = await dialog(page).boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  });
});
