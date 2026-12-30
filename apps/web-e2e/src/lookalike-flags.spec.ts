import { getCountries } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

type QuestionType = 'flag-to-name' | 'name-to-flag' | 'type-name' | 'match-pairs';

/** Romênia e Chade são quase idênticas; com só 4 bandeiras, elas aparecem juntas. */
const POOL = ['RO', 'TD', 'BR', 'JP'];
const TAGS: Record<string, [tag: string, region: string] | undefined> = {
  RO: ['EU', 'da Europa'],
  TD: ['AF', 'da África'],
};

const buttons = (page: Page, group: string) =>
  page.getByRole('group', { name: group, exact: true }).getByRole('button');
const tag = (element: Locator) => element.locator('[data-image-tag]');
const next = (page: Page) => page.getByRole('button', { name: 'Continuar' });

async function openRound(page: Page, questionTypes: QuestionType[]) {
  const excluded = getCountries()
    .map((c) => c.code)
    .filter((code) => !POOL.includes(code));
  await storeGameConfig(page, { questionTypes, excluded, size: 5 });
  await page.goto('/jogos/bandeiras');
  await expect(page.getByText('1 de 4')).toBeVisible();
  await sheetOpened(page);
}

async function codeOf(image: Locator): Promise<string> {
  const src = (await image.getAttribute('src')) ?? '';
  return src.replace('/flags/', '').replace('.svg', '').toUpperCase();
}

/** Confere a sigla e o nome de cada bandeira do grupo; devolve os países dele. */
async function expectTags(tiles: Locator): Promise<string[]> {
  await expect(tiles).toHaveCount(4);
  const codes: string[] = [];
  for (const [i, tile] of (await tiles.all()).entries()) {
    const code = await codeOf(tile.locator('img'));
    const expected = TAGS[code];
    codes.push(code);
    await expect(tag(tile)).toHaveText(expected ? [expected[0]] : []);
    await expect(tile).toHaveAccessibleName(
      expected ? `Bandeira ${i + 1}, ${expected[1]}` : `Bandeira ${i + 1}`,
    );
  }
  return codes.sort();
}

for (const type of ['flag-to-name', 'type-name'] as const) {
  test(`"${type}": só Romênia e Chade trazem a sigla`, async ({ page }) => {
    await openRound(page, [type]);
    const seen: string[] = [];
    for (let i = 1; i <= 4; i++) {
      await expect(page.getByText(`${i} de 4`)).toBeVisible();
      const image = page.getByRole('img', { name: /^Bandeira a identificar/ });
      const code = await codeOf(image);
      const expected = TAGS[code];
      seen.push(code);
      await expect(tag(page.locator('main'))).toHaveText(expected ? [expected[0]] : []);
      await expect(image).toHaveAccessibleName(
        expected ? `Bandeira a identificar, ${expected[1]}` : 'Bandeira a identificar',
      );
      if (type === 'type-name') await page.getByRole('button', { name: 'Não sei' }).click();
      else await buttons(page, 'Opções de resposta').first().click();
      await next(page).click();
    }
    expect(seen.sort()).toEqual([...POOL].sort());
  });
}

test('"name-to-flag": só Romênia e Chade trazem a sigla, em todas as perguntas', async ({
  page,
}) => {
  await openRound(page, ['name-to-flag']);
  for (let i = 1; i <= 4; i++) {
    await expect(page.getByText(`${i} de 4`)).toBeVisible();
    const options = buttons(page, 'Opções de resposta');
    expect(await expectTags(options)).toEqual([...POOL].sort());
    await options.first().click();
    await next(page).click();
  }
});

test('"match-pairs" em 320 px: as siglas cabem nas bandeiras, e os blocos ficam alinhados', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openRound(page, ['match-pairs']);
  const flags = buttons(page, 'Bandeiras');
  const names = buttons(page, 'Países');
  expect(await expectTags(flags)).toEqual([...POOL].sort());
  await expect(tag(names)).toHaveCount(0);

  const box = async (locator: Locator) => {
    const result = await locator.boundingBox();
    if (!result) throw new Error('elemento não visível');
    return result;
  };
  for (let i = 0; i < 4; i++) {
    const [flag, name] = [await box(flags.nth(i)), await box(names.nth(i))];
    expect(flag.y).toBeCloseTo(name.y, 0);
    expect(flag.height).toBeCloseTo(name.height, 0);
  }
  for (const mark of await tag(flags).all()) {
    const outer = await box(mark.locator('xpath=ancestor::button').locator('img'));
    const inner = await box(mark);
    expect(inner.x).toBeGreaterThan(outer.x);
    expect(inner.y).toBeGreaterThan(outer.y);
    expect(inner.x + inner.width).toBeLessThan(outer.x + outer.width);
    expect(inner.y + inner.height).toBeLessThan(outer.y + outer.height);
    expect(
      await mark.evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    ).toBeGreaterThanOrEqual(12);
  }
});

const tooltip = (page: Page) => page.getByText('Continente: Europa', { exact: true });

test('a dica da sigla aparece ao passar o mouse e some ao sair', async ({ page, isMobile }) => {
  test.skip(isMobile, 'só com mouse');
  for (const type of ['name-to-flag', 'match-pairs'] as const) {
    await openRound(page, [type]);
    await expect(tooltip(page)).toBeHidden();
    await page.getByText('EU', { exact: true }).hover();
    await expect(tooltip(page)).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(tooltip(page)).toBeHidden();
    await page.evaluate(() => sessionStorage.clear());
  }
});

test.describe('toque em 320 px', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } });

  for (const [type, group] of [
    ['name-to-flag', 'Opções de resposta'],
    ['match-pairs', 'Bandeiras'],
  ] as const) {
    test(`"${type}": tocar na sigla mostra a dica, cabe na tela e não responde`, async ({
      page,
    }) => {
      await openRound(page, [type]);
      const tiles = buttons(page, group);
      const europe = page.getByText('EU', { exact: true });
      await europe.tap();
      await expect(tooltip(page)).toBeVisible();
      const box = await tooltip(page).boundingBox();
      expect(box?.x).toBeGreaterThanOrEqual(0);
      await expect(next(page)).toHaveCount(0);
      for (const tile of await tiles.all()) {
        await expect(tile).not.toHaveAttribute('aria-disabled');
        await expect(tile).not.toHaveAttribute('aria-pressed', 'true');
      }
      await page.getByRole('heading', { level: 1 }).tap();
      await expect(tooltip(page)).toBeHidden();
    });
  }

  test('"type-name": tocar na sigla mostra a dica', async ({ page }) => {
    await openRound(page, ['type-name']);
    const mark = page.getByRole('button', { name: / Continente: / });
    // Brasil e Japão não têm sigla: vai até a primeira bandeira que tem.
    for (let i = 0; i < 2 && (await mark.count()) === 0; i++) {
      await page.getByRole('button', { name: 'Não sei' }).tap();
      await next(page).tap();
    }
    await mark.tap();
    const text = page.locator('[data-image-tag-tooltip]');
    await expect(text).toBeVisible();
    await expect(text).toHaveText(/^Continente: (Europa|África)$/);
    await page.getByRole('heading', { level: 1 }).tap();
    await expect(text).toBeHidden();
  });
});

test('a dica aparece com o foco do teclado na opção', async ({ page }) => {
  await openRound(page, ['name-to-flag']);
  const option = buttons(page, 'Opções de resposta').filter({ has: page.getByText('EU') });
  for (let i = 0; i < 4 && !(await option.evaluate((e) => e === document.activeElement)); i++)
    await page.keyboard.press('Tab');
  await expect(option).toBeFocused();
  await expect(tooltip(page)).toBeVisible();
});
