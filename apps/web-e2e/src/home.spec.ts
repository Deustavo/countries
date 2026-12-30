import { expect, test } from '@playwright/test';

test.describe('página inicial', () => {
  test('lista o jogo "Bandeiras" com descrição e botão Jogar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aprenda o mundo jogando');

    const card = page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: 'Bandeiras' }) });
    await expect(card).toBeVisible();
    await expect(card).toContainText('escolha o país certo');
    await expect(card.getByRole('link', { name: /Jogar/ })).toHaveText('Jogar');
  });

  test('"Jogar" leva a /jogos/bandeiras e começa uma rodada', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Jogar/ }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(page).toHaveTitle('Bandeiras — Países');
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button'),
    ).toHaveCount(4);
    await expect(page.getByRole('progressbar', { name: 'Progresso da rodada' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
  });
});
