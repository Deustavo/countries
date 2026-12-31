import { expect, type Page, test } from '@playwright/test';
import { openAdvanced, storeGameConfig } from './game-config';

const difficulty = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Dificuldade' }).getByRole('radio', { name });
const attempts = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Tentativas para escrever o nome' })
    .getByRole('radio', { name, exact: true });
const size = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Tamanho da rodada' }).getByRole('radio', { name, exact: true });
const summary = (page: Page) => page.locator('footer [aria-live="polite"]');
const startButton = (page: Page) => page.getByRole('button', { name: 'Começar' });
const playLink = (page: Page) =>
  page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });

/** Clica no rótulo visível: o rádio nativo fica oculto. */
async function choose(page: Page, name: string) {
  await page.getByRole('group', { name: 'Dificuldade' }).getByText(name, { exact: true }).click();
  await expect(difficulty(page, name)).toBeChecked();
}

async function openSetup(page: Page) {
  await page.goto('/jogos/bandeiras/configurar');
  await expect(startButton(page)).toBeVisible();
}

async function startRound(page: Page) {
  await startButton(page).click();
  await expect(page.getByRole('progressbar')).toBeVisible();
}

test.describe('dificuldade', () => {
  test('cada nível muda a quantidade de bandeiras e de tentativas', async ({ page }) => {
    await openSetup(page);
    await expect(difficulty(page, 'Fácil')).toBeChecked();
    await expect(summary(page)).toHaveText('57 bandeiras selecionadas Rodada de 10 perguntas');
    await openAdvanced(page);
    await expect(attempts(page, '3')).toBeChecked();
    await choose(page, 'Médio');
    await expect(summary(page)).toContainText('157 bandeiras selecionadas');
    await expect(attempts(page, '2')).toBeChecked();
    await choose(page, 'Difícil');
    await expect(summary(page)).toContainText('241 bandeiras selecionadas');
    await expect(attempts(page, '1')).toBeChecked();
  });

  test('o nível jogado aparece na página inicial, também ao voltar pelo navegador', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(playLink(page)).toHaveAccessibleDescription('Dificuldade: Fácil');
    await page.getByRole('link', { name: 'Configurar Bandeiras do mundo' }).click();
    await choose(page, 'Difícil');
    await startRound(page);
    await page.goBack();
    await expect(playLink(page)).toHaveAccessibleDescription('Dificuldade: Difícil');

    await playLink(page).click();
    await page.getByRole('button', { name: 'Sair da rodada' }).click();
    await page.getByRole('button', { name: 'Abandonar rodada' }).click();
    await expect(playLink(page)).toHaveAccessibleDescription('Dificuldade: Difícil');

    await openSetup(page);
    await expect(difficulty(page, 'Difícil')).toBeChecked();
  });

  test('editar vira "Customizado"; os ajustes voltam depois de jogar num nível', async ({
    page,
  }) => {
    await openSetup(page);
    await page.getByRole('group', { name: 'Tamanho da rodada' }).getByText('20').click();
    await expect(difficulty(page, 'Customizado')).toBeChecked();
    await expect(summary(page)).toHaveText('57 bandeiras selecionadas Rodada de 20 perguntas');
    await startRound(page);
    await page.goto('/');
    await expect(playLink(page)).toHaveAccessibleDescription('Dificuldade: Customizado');

    await openSetup(page);
    await choose(page, 'Médio');
    await expect(size(page, '10')).toBeChecked();
    await startRound(page);
    await page.goto('/jogos/bandeiras/configurar');
    await expect(difficulty(page, 'Médio')).toBeChecked();
    await choose(page, 'Customizado');
    await expect(size(page, '20')).toBeChecked();
    await expect(summary(page)).toContainText('57 bandeiras selecionadas');
  });

  test('sair sem começar não muda a dificuldade', async ({ page }) => {
    await openSetup(page);
    await choose(page, 'Difícil');
    await page.getByRole('link', { name: 'Sair do jogo' }).click();
    await expect(playLink(page)).toHaveAccessibleDescription('Dificuldade: Fácil');
  });

  test('uma configuração antiga abre como "Customizado"', async ({ page }) => {
    await storeGameConfig(page, { regions: ['Europa'], size: 5 });
    await openSetup(page);
    await expect(difficulty(page, 'Customizado')).toBeChecked();
    await expect(summary(page)).toHaveText('56 bandeiras selecionadas Rodada de 5 perguntas');
  });

  test('pelo teclado, as setas trocam o nível', async ({ page }) => {
    await openSetup(page);
    await page.getByRole('link', { name: 'Sair do jogo' }).focus();
    await page.keyboard.press('Tab');
    await expect(difficulty(page, 'Fácil')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(difficulty(page, 'Médio')).toBeChecked();
    await openAdvanced(page);
    await expect(attempts(page, '2')).toBeChecked();
  });
});
