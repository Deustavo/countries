import { getCountries, getCountry } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

type ChoiceType = 'flag-to-name' | 'name-to-flag';

const buttons = (page: Page, group: string) =>
  page.getByRole('group', { name: group, exact: true }).getByRole('button');
const options = (page: Page) => buttons(page, 'Opções de resposta');
const flags = (page: Page) => buttons(page, 'Bandeiras');
const names = (page: Page) => buttons(page, 'Países');
const next = (page: Page) => page.getByRole('button', { name: 'Continuar' });
const stub = (option: Locator) => option.locator('[data-ticket-stub]');

async function nameOfFlag(image: Locator): Promise<string> {
  const src = (await image.getAttribute('src')) ?? '';
  const country = getCountry(src.replace('/flags/', '').replace('.svg', ''));
  if (!country) throw new Error(`bandeira desconhecida: ${src}`);
  return country.name;
}

async function openRound(page: Page, type: ChoiceType | 'match-pairs', excluded: string[] = []) {
  await storeGameConfig(page, { questionTypes: [type], size: 5, excluded });
  await page.goto('/jogos/bandeiras');
  await expect(page.getByRole('progressbar')).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await sheetOpened(page);
}

/** Posição da opção certa (ou da primeira errada). */
async function choicePosition(page: Page, type: ChoiceType, correct: boolean): Promise<number> {
  await expect(options(page)).toHaveCount(4);
  const all = await options(page).all();
  const shown =
    type === 'flag-to-name'
      ? await Promise.all(all.map(async (o) => (await o.innerText()).replace(/^\d\s*/, '').trim()))
      : await Promise.all(all.map((o) => nameOfFlag(o.locator('img'))));
  const asked =
    type === 'flag-to-name'
      ? await nameOfFlag(page.getByRole('img', { name: 'Bandeira a identificar' }))
      : await page.locator('main h1 + div p').innerText();
  const position = shown.findIndex((name) => (name === asked) === correct);
  if (position < 0) throw new Error(`opção não encontrada: ${asked} em ${shown.join(', ')}`);
  return position;
}

/** Quanto o canhoto saiu do lugar, na direção do picote. */
const offset = (option: Locator) =>
  stub(option).evaluate((element) => {
    const { translate } = getComputedStyle(element);
    return translate === 'none'
      ? 0
      : Math.max(...translate.split(' ').map((n) => Math.abs(parseFloat(n))));
  });

/** Confere quais opções têm o canhoto destacado, pelo atributo e pela posição. */
async function expectDetached(group: Locator, detached: number[]) {
  for (const [i, option] of (await group.all()).entries()) {
    const out = detached.includes(i);
    await expect(stub(option)).toHaveAttribute('data-ticket-stub', out ? 'detached' : 'attached');
    if (out) await expect.poll(() => offset(option)).toBeGreaterThanOrEqual(5);
    else await expect.poll(() => offset(option)).toBe(0);
  }
}

/** Espera o tremor, o salto e o canhoto pararem. */
const settled = (page: Page) =>
  page.evaluate(async () => {
    await Promise.all(document.getAnimations().map((animation) => animation.finished));
  });

/** Canhotos destacados que saem da tela, cobrem outro botão ou ficam sob o painel. */
const stubProblems = (page: Page) =>
  page.evaluate(() => {
    const width = document.documentElement.getBoundingClientRect().width;
    const problems: string[] = [];
    if (document.documentElement.scrollWidth > Math.ceil(width))
      problems.push('rolagem horizontal');
    const stubs = [...document.querySelectorAll('[data-ticket-stub="detached"]')];
    if (stubs.length === 0) problems.push('nenhum canhoto destacado');
    for (const element of stubs) {
      const s = element.getBoundingClientRect();
      const name = element.closest('button')?.textContent;
      if (s.left < 0 || s.right > width) problems.push(`fora da tela: ${name}`);
      const others = [
        ...document.querySelectorAll('main [role="group"] button'),
        ...document.querySelectorAll('section[aria-label="Resultado da resposta"]'),
      ].filter((other) => !other.contains(element));
      for (const other of others) {
        const o = other.getBoundingClientRect();
        if (s.left < o.right && s.right > o.left && s.top < o.bottom && s.bottom > o.top)
          problems.push(`${name} cobre ${other.textContent}`);
      }
    }
    return problems;
  });

for (const type of ['flag-to-name', 'name-to-flag'] as const) {
  test(`"${type}": o canhoto se destaca só na escolhida, e a pergunta seguinte vem inteira`, async ({
    page,
  }) => {
    await openRound(page, type);
    await expectDetached(options(page), []);
    for (const [i, option] of (await options(page).all()).entries())
      await expect(stub(option)).toHaveText(String(i + 1));

    const right = await choicePosition(page, type, true);
    await options(page).nth(right).click();
    await expectDetached(options(page), [right]);

    await next(page).click();
    await expect(page.getByText('2 de 5')).toBeVisible();
    await expectDetached(options(page), []);

    // Agora pelo teclado, e errando: a correta é revelada inteira.
    const wrong = await choicePosition(page, type, false);
    await page.keyboard.press(String(wrong + 1));
    await expect(options(page).nth(wrong)).toHaveAccessibleName(/sua resposta, incorreta/);
    await expectDetached(options(page), [wrong]);
  });

  for (const correct of [true, false]) {
    test(`"${type}" em 320 px: ao ${correct ? 'acertar' : 'errar'}, o canhoto cabe e nada se move`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      const short = getCountries().filter((c) => c.name.length <= 10);
      const codes = new Set(short.map((c) => c.code));
      await openRound(
        page,
        type,
        getCountries()
          .map((c) => c.code)
          .filter((code) => !codes.has(code)),
      );
      const places = () =>
        page.evaluate(() =>
          [
            ...document.querySelectorAll<HTMLElement>(
              'main h1, main h1 + div, main [role="group"] button',
            ),
          ]
            .map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight].join())
            .concat(String(document.documentElement.scrollHeight)),
        );
      const before = await places();
      const position = await choicePosition(page, type, correct);
      await options(page)
        .nth(position)
        .evaluate((button: HTMLButtonElement) => button.click());
      await expect(next(page)).toBeVisible();
      expect(await places()).toEqual(before);
      await settled(page);
      expect(await places()).toEqual(before);
      expect(await stubProblems(page)).toEqual([]);
    });
  }

  test(`"${type}" em 320 px: as maiores palavras não alargam a página`, async ({ page }) => {
    const longestWord = (name: string) => Math.max(...name.split(/[\s-]/).map((w) => w.length));
    const kept = [...getCountries()]
      .sort((a, b) => longestWord(b.name) - longestWord(a.name))
      .slice(0, 4)
      .map((c) => c.code);
    await page.setViewportSize({ width: 320, height: 568 });
    await openRound(
      page,
      type,
      getCountries()
        .map((c) => c.code)
        .filter((code) => !kept.includes(code)),
    );
    for (let i = 1; i <= 4; i++) {
      await expect(page.getByText(`${i} de 4`)).toBeVisible();
      await options(page).first().click();
      await settled(page);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.getBoundingClientRect().width,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await next(page).click();
    }
  });
}

/** Posição, na outra coluna, do nome de cada bandeira. */
async function pairPositions(page: Page): Promise<number[]> {
  await expect(flags(page)).toHaveCount(4);
  const shown = (await names(page).allInnerTexts()).map((t) => t.replace(/^\d\s*/, '').trim());
  const images = await flags(page).locator('img').all();
  return Promise.all(images.map(async (image) => shown.indexOf(await nameOfFlag(image))));
}

test('pares: o canhoto acompanha a seleção, o erro e o par ligado', async ({ page }) => {
  await openRound(page, 'match-pairs');
  const positions = await pairPositions(page);

  await flags(page).nth(0).click();
  await expectDetached(flags(page), [0]);
  await flags(page).nth(0).click();
  await expectDetached(flags(page), []);

  await flags(page).nth(0).click();
  await names(page).nth(positions[1]).click();
  await expect(flags(page).nth(0)).toHaveAccessibleName(/par errado/);
  await expectDetached(flags(page), []);
  await expectDetached(names(page), []);

  // O par errado pode ser escolhido de novo.
  await flags(page).nth(0).click();
  await names(page).nth(positions[0]).click();
  await expectDetached(flags(page), [0]);
  await expectDetached(names(page), [positions[0]]);
  await expect(stub(flags(page).nth(0))).toHaveText('A');
  await expect(stub(names(page).nth(positions[0]))).toHaveText('A');
});

test('pares em 320 px: os canhotos destacados cabem, sem cobrir outros blocos', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openRound(page, 'match-pairs');
  const positions = await pairPositions(page);
  for (const [i, position] of positions.entries()) {
    await flags(page)
      .nth(i)
      .evaluate((button: HTMLButtonElement) => button.click());
    await names(page)
      .nth(position)
      .evaluate((button: HTMLButtonElement) => button.click());
    if (i < 3) {
      await settled(page);
      expect(await stubProblems(page)).toEqual([]);
    }
  }
});

test.describe('movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('o canhoto aparece já separado, sem animação', async ({ page }) => {
    await openRound(page, 'flag-to-name');
    const position = await choicePosition(page, 'flag-to-name', true);
    const option = options(page).nth(position);
    await option.click();
    await expect(stub(option)).toHaveAttribute('data-ticket-stub', 'detached');
    expect(await offset(option)).toBe(6);
    await expect(stub(option)).toHaveCSS('transition-duration', '0s');
  });
});
