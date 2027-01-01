import { expect, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { homeOpened } from './home-screen';
import { mockPlayers } from './match-api';

type Sample = { title: number; lastCard: number; overflow: number };

/** Registra, a cada quadro, a posição do título e do último cartão, em alturas de tela. */
async function recordHome(page: Page) {
  await page.addInitScript(() => {
    const samples: unknown[] = [];
    Object.assign(window, { homeSamples: samples });
    const sample = () => {
      const home = document.querySelector('[data-home-screen]');
      const title = home?.querySelector('h1');
      const card = home?.querySelector('li:last-child');
      if (title && card) {
        samples.push({
          title: title.getBoundingClientRect().top / innerHeight,
          lastCard: card.getBoundingClientRect().top / innerHeight,
          overflow: document.documentElement.scrollHeight - innerHeight,
        });
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

/** Devolve os quadros registrados e recomeça o registro. */
const takeSamples = (page: Page) =>
  page.evaluate(() => (window as unknown as { homeSamples: Sample[] }).homeSamples.splice(0));

const isSorted = (values: number[]) => values.every((v, i) => i === 0 || v >= values[i - 1]);
const play = (page: Page) => page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });

test.beforeEach(async ({ page }) => {
  await storeGameConfig(page);
  await recordHome(page);
  await mockPlayers(page);
  await page.goto('/');
  await homeOpened(page);
});

test('os elementos sobem ao abrir, o título antes dos cartões, sem criar rolagem', async ({
  page,
}) => {
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  const samples = await takeSamples(page);
  const last = samples[samples.length - 1];
  for (const key of ['title', 'lastCard'] as const) {
    const tops = samples.map((s) => s[key]);
    expect(tops[0]).toBeGreaterThan(last[key]);
    expect(isSorted(tops.toReversed())).toBe(true);
  }
  // No meio do caminho, falta mais para o cartão do que para o título.
  expect(samples.some((s) => s.lastCard - last.lastCard > s.title - last.title + 0.02)).toBe(true);
  expect(new Set(samples.map((s) => s.overflow)).size).toBe(1);
});

for (const [name, url] of [
  ['Jogar sozinho Bandeiras do mundo', /\/jogos\/bandeiras$/],
  ['Configurar Bandeiras do mundo', /\/jogos\/bandeiras\/configurar$/],
] as const) {
  test(`"${name}": tudo desce antes de a outra página abrir`, async ({ page }) => {
    await takeSamples(page);
    await page.getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('[data-game-sheet]')).toBeVisible();
    const tops = (await takeSamples(page)).map((s) => s.title);
    expect(isSorted(tops)).toBe(true);
    expect(Math.max(...tops)).toBeGreaterThan(0.8);
  });
}

test('rolada até o fim, a página também sai inteira da tela', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await play(page).focus();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await takeSamples(page);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
  const tops = (await takeSamples(page)).map((s) => s.title);
  expect(tops[0]).toBeLessThan(0);
  expect(Math.max(...tops)).toBeGreaterThan(0.8);
});

test('voltar pelo navegador depois de sair mostra a página inicial', async ({ page }) => {
  await play(page).click();
  await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
  await page.goBack();
  await homeOpened(page);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Devorador de países' }),
  ).toBeInViewport();
  await play(page).click();
  await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
});

test.describe('com movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('abre e sai sem animação', async ({ page }) => {
    await play(page).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    const { inView, moving } = await takeSamples(page).then((samples) => ({
      inView: samples[0].title,
      moving: samples.filter((s) => s.title > samples[0].title && s.title < 0.9),
    }));
    expect(inView).toBeLessThan(0.2);
    expect(moving).toEqual([]);
  });
});
