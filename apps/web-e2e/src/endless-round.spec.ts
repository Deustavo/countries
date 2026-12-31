import { getCountries, getCountry } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { openAdvanced, storeGameConfig } from './game-config';

const FOUR = ['BR', 'JP', 'KE', 'FR'];
/** Exclui tudo menos 4 bandeiras. */
const excluded = getCountries()
  .map((c) => c.code)
  .filter((c) => !FOUR.includes(c));

const options = (page: Page) =>
  page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
const flag = (page: Page) => page.getByRole('img', { name: 'Bandeira a identificar' });
const next = (page: Page) => page.getByRole('button', { name: 'Continuar' });
const finish = (page: Page) => page.getByRole('button', { name: 'Encerrar' });
const startButton = (page: Page) => page.getByRole('button', { name: 'Começar' });
const sizeRadio = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Tamanho da rodada' }).getByRole('radio', { name, exact: true });
const continent = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Continentes' })
    .getByRole('checkbox', { name: new RegExp(`^${name}`) });
const question = (page: Page, n: number) => page.getByText(`Pergunta ${n}`, { exact: true });

async function currentCountry(page: Page) {
  const src = (await flag(page).getAttribute('src')) ?? '';
  const country = getCountry(src.replace('/flags/', '').replace('.svg', ''));
  if (!country) throw new Error(`bandeira desconhecida: ${src}`);
  return country;
}

async function answer(page: Page, correct: boolean) {
  const { code, name } = await currentCountry(page);
  const right = page.getByRole('button', { name, exact: true });
  await (correct ? right : options(page).filter({ hasNotText: name }).first()).click();
  return code;
}

async function tabTo(page: Page, target: Locator, limit = 20) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('o foco não chegou ao elemento');
}

test.describe('rodada infinita', () => {
  test('escolher "Infinita", passar do conjunto de 4 e encerrar no meio de uma pergunta', async ({
    page,
  }) => {
    await storeGameConfig(page, { excluded });
    await page.goto('/jogos/bandeiras/configurar');
    await sizeRadio(page, 'Infinita').locator('xpath=ancestor::label[1]').click();
    await expect(page.locator('footer [aria-live="polite"]')).toHaveText(
      '4 bandeiras selecionadas Rodada infinita',
    );
    await startButton(page).click();
    await expect(question(page, 1)).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    await expect(finish(page)).toHaveAttribute('aria-disabled', 'true');

    const seen: string[] = [];
    for (let i = 1; i <= 11; i++) {
      await expect(question(page, i)).toBeVisible();
      // Erra a 3ª e a 8ª.
      seen.push(await answer(page, i !== 3 && i !== 8));
      await next(page).click();
    }
    expect(FOUR).toEqual(expect.arrayContaining(seen));
    seen.forEach((code, i) => expect(seen.slice(i + 1, i + 3)).not.toContain(code));

    await expect(question(page, 12)).toBeVisible();
    await expect(page.getByText('9 acertos', { exact: true })).toBeVisible();
    await finish(page).click();
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByText(/de 11 acertos/)).toHaveText('9 de 11 acertos');
    await expect(page.getByRole('heading', { name: /^Resultado da rodada/ })).toBeFocused();
    const missed = [...new Set([seen[2], seen[7]])].map((code) => getCountry(code)?.name ?? '');
    await expect(page.getByRole('listitem')).toHaveText(missed);

    await page.getByRole('button', { name: 'Jogar novamente' }).click();
    await expect(question(page, 1)).toBeVisible();
    await expect(page.getByText('0 acertos', { exact: true })).toBeVisible();
  });

  test('a escolha é lembrada na configuração e vale em "Jogar" na página inicial', async ({
    page,
  }) => {
    await storeGameConfig(page);
    await page.goto('/jogos/bandeiras/configurar');
    await sizeRadio(page, 'Infinita').locator('xpath=ancestor::label[1]').click();
    await startButton(page).click();
    await expect(question(page, 1)).toBeVisible();

    await page.goto('/jogos/bandeiras/configurar');
    await expect(sizeRadio(page, 'Infinita')).toBeChecked();

    await page.goto('/');
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(question(page, 1)).toBeVisible();
    await expect(finish(page)).toBeVisible();
    await expect(startButton(page)).toHaveCount(0);
  });

  test('uma configuração guardada com "Todas" abre em "Infinita"', async ({ page }) => {
    await storeGameConfig(page, { regions: ['Europa'], size: 'all' });
    await page.goto('/jogos/bandeiras/configurar');
    await expect(sizeRadio(page, 'Infinita')).toBeChecked();
    await openAdvanced(page);
    await expect(continent(page, 'Europa')).toBeChecked();
    await expect(continent(page, 'Ásia')).not.toBeChecked();

    await page.goto('/jogos/bandeiras');
    await expect(question(page, 1)).toBeVisible();
    expect((await currentCountry(page)).region).toBe('Europa');
  });

  test('só com o teclado: responder, continuar e encerrar', async ({ page }) => {
    await storeGameConfig(page, { size: 'endless' });
    await page.goto('/jogos/bandeiras');
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
    for (let i = 1; i <= 2; i++) {
      await expect(question(page, i)).toBeVisible();
      await page.keyboard.press('1');
      await expect(next(page)).toBeFocused();
      await page.keyboard.press('Enter');
    }
    await expect(question(page, 3)).toBeVisible();
    await tabTo(page, finish(page));
    await page.keyboard.press('Enter');
    await expect(page.getByText(/de 2 acertos/)).toBeVisible();
  });

  test('sair pelo "×" continua pedindo confirmação', async ({ page }) => {
    await storeGameConfig(page, { size: 'endless' });
    await page.goto('/jogos/bandeiras');
    await answer(page, true);
    await page.getByRole('button', { name: 'Sair da rodada' }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.getByRole('button', { name: 'Abandonar rodada' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
