import { expect, type Page, test } from '@playwright/test';
import { sheetOpened } from './game-sheet';

const helpButton = (page: Page) =>
  page.getByRole('button', { name: 'Entenda os tipos de pergunta' });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Tipos de pergunta' });
const stepTitle = (page: Page) => dialog(page).getByRole('heading', { level: 3 });
const dialogButton = (page: Page, name: string) => dialog(page).getByRole('button', { name });

const TYPES = ['Escolher o país', 'Escolher a bandeira', 'Escrever o nome', 'Ligar os pares'];

test.beforeEach(async ({ page }) => {
  await page.goto('/jogos/bandeiras/configurar');
  await sheetOpened(page);
});

test('explica um tipo por etapa, sem mudar de tamanho nem a configuração', async ({ page }) => {
  await helpButton(page).click();
  await expect(dialogButton(page, 'Voltar')).toHaveAttribute('aria-disabled', 'true');
  const box = await dialog(page).boundingBox();

  for (const [i, type] of TYPES.entries()) {
    await expect(stepTitle(page)).toHaveText(type);
    await expect(dialog(page)).toHaveAccessibleDescription(new RegExp(`^Etapa ${i + 1} de 4`));
    expect(await dialog(page).boundingBox()).toEqual(box);
    await dialogButton(page, i < TYPES.length - 1 ? 'Próximo' : 'Entendi').click();
  }

  await expect(dialog(page)).toBeHidden();
  await expect(helpButton(page)).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Fácil' })).toBeChecked();
});

test('funciona só com o teclado e reabre na primeira etapa', async ({ page }) => {
  await helpButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialogButton(page, 'Próximo')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(stepTitle(page)).toHaveText(TYPES[1]);
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(stepTitle(page)).toHaveText(TYPES[0]);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(stepTitle(page)).toHaveText(TYPES[1]);

  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(helpButton(page)).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(stepTitle(page)).toHaveText(TYPES[0]);
});

test('cabe em 320 px de largura', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await helpButton(page).click();
  const overflow = await dialog(page).evaluate((el) => ({
    x: el.scrollWidth - el.clientWidth,
    y: el.scrollHeight - el.clientHeight,
  }));
  expect(overflow).toEqual({ x: 0, y: 0 });
});
