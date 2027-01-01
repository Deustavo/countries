import { expect, type Locator, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';
import { homeOpened } from './home-screen';
import { mockPlayers } from './match-api';

/** Altura da base, que é também quanto a tecla desce. */
const DEPTH = 4;

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error('elemento não visível');
  return result;
}

/** Lugar de tudo na página, menos da tecla pressionada e do que está dentro dela. */
const othersPlaces = (key: Locator) =>
  key.evaluate((pressed) =>
    [...document.querySelectorAll('body *')]
      .filter((element) => !pressed.contains(element))
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x, y, width, height].join();
      })
      .concat(String(document.documentElement.scrollHeight)),
  );

/** Aperta a tecla a `inset` px do limite, confere que só ela desce, e solta. */
async function pressAndRelease(page: Page, key: Locator, edge: 'top' | 'bottom') {
  await key.scrollIntoViewIfNeeded();
  const before = await box(key);
  const others = await othersPlaces(key);
  const x = before.x + before.width / 2;
  await page.mouse.move(x, edge === 'top' ? before.y + 0.5 : before.y + before.height - 0.5);
  await page.mouse.down();
  await expect.poll(async () => (await box(key)).y).toBeCloseTo(before.y + DEPTH, 1);
  await expect(key).toHaveCSS('translate', `0px ${DEPTH}px`);
  expect(await othersPlaces(key)).toEqual(others);
  await page.mouse.up();
}

for (const edge of ['top', 'bottom'] as const) {
  const name = edge === 'top' ? 'superior' : 'inferior';

  test(`clicar no limite ${name} de "Jogar", "Não sei" e "Continuar" executa a ação`, async ({
    page,
  }) => {
    await storeGameConfig(page, { questionTypes: ['type-name'], size: 5 });
    await mockPlayers(page);
    await page.goto('/');
    await homeOpened(page);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await pressAndRelease(
      page,
      page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }),
      edge,
    );
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await sheetOpened(page);

    await pressAndRelease(page, page.getByRole('button', { name: 'Não sei' }), edge);
    const next = page.getByRole('button', { name: 'Continuar' });
    await expect(next).toBeVisible();
    // O painel e o carimbo ainda se movem por conta própria.
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)).then(() => {
        /* não devolve as animações, que não são serializáveis */
      }),
    );
    await pressAndRelease(page, next, edge);
    await expect(page.getByText('2 de 5')).toBeVisible();
  });

  test(`clicar no limite ${name} de uma escolha da configuração a marca`, async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await sheetOpened(page);
    const hard = page.getByRole('radio', { name: 'Difícil' });
    const key = page.locator('label').filter({ has: hard });
    const raised = await box(key);
    await pressAndRelease(page, key, edge);
    await expect(hard).toBeChecked();
    // Marcada, continua afundada, com o mesmo tamanho.
    await page.mouse.move(0, 0);
    await expect(key).toHaveCSS('translate', `0px ${DEPTH}px`);
    await expect(key).toHaveCSS('box-shadow', 'none');
    const sunk = await box(key);
    expect([sunk.width, sunk.height]).toEqual([raised.width, raised.height]);
  });
}

test('um botão indisponível não tem base nem afunda', async ({ page }) => {
  await storeGameConfig(page, { questionTypes: ['type-name'], size: 5 });
  await page.goto('/jogos/bandeiras');
  await sheetOpened(page);
  const verify = page.getByRole('button', { name: 'Verificar' });
  await page.getByRole('button', { name: 'Não sei' }).click();
  await expect(verify).toHaveAttribute('aria-disabled', 'true');
  await expect(verify).toHaveCSS('box-shadow', 'none');
  const before = await box(verify);
  await page.mouse.move(before.x + 10, before.y + 10);
  await page.mouse.down();
  await expect(verify).toHaveCSS('translate', 'none');
  expect(await box(verify)).toEqual(before);
  await page.mouse.up();
});
