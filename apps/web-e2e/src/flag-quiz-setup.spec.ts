import { getCountries, type Region } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';

const byName = new Map(getCountries().map((c) => [c.name, c]));

const continents = (page: Page) => page.getByRole('group', { name: 'Continentes' });
const chip = (page: Page, region: Region) =>
  continents(page).getByRole('checkbox', { name: new RegExp(`^${region}(\\s|\\(|$)`) });
const flagList = (page: Page) => page.getByRole('group', { name: 'Bandeiras' });
const startButton = (page: Page) => page.getByRole('button', { name: 'Começar' });
const summary = (page: Page) => page.locator('footer [aria-live="polite"]');
const options = (page: Page) =>
  page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
const flag = (page: Page) => page.getByRole('img', { name: 'Bandeira a identificar' });

const REGIONS: Region[] = ['África', 'Américas', 'Ásia', 'Europa', 'Oceania', 'Antártida'];

/**
 * Clica no controle como o usuário: no rótulo visível. O checkbox/rádio nativo fica
 * visualmente oculto, então clicar nele direto acertaria o ícone por cima.
 */
async function select(control: Locator) {
  await control.locator('xpath=ancestor::label[1]').click();
  await expect(control).toBeChecked();
}

async function unselect(control: Locator) {
  await control.locator('xpath=ancestor::label[1]').click();
  await expect(control).not.toBeChecked();
}

async function keepOnly(page: Page, keep: Region[]) {
  for (const region of REGIONS) {
    if (!keep.includes(region)) await unselect(chip(page, region));
  }
}

async function openList(page: Page) {
  await page.getByText(/^Escolher bandeiras/).click();
}

/** Nomes das 4 opções e o código da bandeira exibida. */
async function currentQuestion(page: Page) {
  await expect(options(page)).toHaveCount(4);
  const src = (await flag(page).getAttribute('src')) ?? '';
  const code = src.replace('/flags/', '').replace('.svg', '').toUpperCase();
  const names = (await options(page).allInnerTexts()).map((t) => t.replace(/^\d\s*/, '').trim());
  return { code, names };
}

/** Responde certo (pelo código da bandeira) e continua. */
async function answerCorrectly(page: Page, code: string) {
  const name = getCountries().find((c) => c.code === code)?.name ?? '';
  await options(page).filter({ hasText: name }).first().click();
  await page.getByRole('button', { name: 'Continuar' }).click();
}

/** Aperta Tab até o foco chegar ao elemento. */
async function tabTo(page: Page, target: Locator, limit = 40) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('o foco não chegou ao elemento');
}

test.describe('configuração do jogo de bandeiras', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jogos/bandeiras');
    await expect(startButton(page)).toBeVisible();
  });

  test('só Europa e tamanho 5: 5 perguntas europeias e "N de 5 acertos"', async ({ page }) => {
    await keepOnly(page, ['Europa']);
    await select(page.getByRole('radio', { name: '5' }));
    await expect(summary(page)).toHaveText('56 bandeiras selecionadas · Rodada de 5 perguntas');
    await startButton(page).click();

    for (let i = 0; i < 5; i++) {
      const { code, names } = await currentQuestion(page);
      expect(getCountries().find((c) => c.code === code)?.region).toBe('Europa');
      for (const name of names) expect(byName.get(name)?.region).toBe('Europa');
      await answerCorrectly(page, code);
    }
    await expect(page.getByText(/de 5 acertos/)).toHaveText('5 de 5 acertos');
  });

  test('o Brasil excluído nunca aparece numa rodada "Todas" das Américas', async ({ page }) => {
    test.setTimeout(180_000);
    await keepOnly(page, ['Américas']);
    await openList(page);
    await unselect(flagList(page).getByRole('checkbox', { name: 'Brasil' }));
    await select(page.getByRole('radio', { name: 'Todas' }));
    await expect(summary(page)).toHaveText('48 bandeiras selecionadas · Rodada de 48 perguntas');
    await startButton(page).click();

    for (let i = 0; i < 48; i++) {
      const { code, names } = await currentQuestion(page);
      expect(code).not.toBe('BR');
      expect(names).not.toContain('Brasil');
      await answerCorrectly(page, code);
    }
    await expect(page.getByText(/de 48 acertos/)).toHaveText('48 de 48 acertos');
  });

  test('só a Antártida bloqueia "Começar" com a mensagem', async ({ page }) => {
    await keepOnly(page, ['Antártida']);
    await expect(summary(page)).toHaveText('Selecione pelo menos 4 bandeiras para começar');
    await expect(startButton(page)).toHaveAttribute('aria-disabled', 'true');
    // O Playwright não clica em botões aria-disabled; dispara o clique direto no botão.
    await startButton(page).dispatchEvent('click');
    await expect(options(page)).toHaveCount(0);
    await expect(startButton(page)).toBeVisible();
  });

  test('a configuração usada é lembrada depois de recarregar', async ({ page }) => {
    await keepOnly(page, ['Ásia']);
    await select(page.getByRole('radio', { name: '20' }));
    await openList(page);
    await unselect(flagList(page).getByRole('checkbox', { name: 'Japão' }));
    await startButton(page).click();
    await expect(options(page)).toHaveCount(4);

    await page.reload();
    await expect(startButton(page)).toBeVisible();
    await expect(chip(page, 'Ásia')).toBeChecked();
    for (const region of REGIONS.filter((r) => r !== 'Ásia')) {
      await expect(chip(page, region)).not.toBeChecked();
    }
    await expect(page.getByRole('radio', { name: '20' })).toBeChecked();
    await openList(page);
    await expect(flagList(page).getByRole('checkbox', { name: 'Japão' })).not.toBeChecked();
    await expect(summary(page)).toHaveText('49 bandeiras selecionadas · Rodada de 20 perguntas');
  });

  test('"Mudar configuração" volta à configuração preenchida', async ({ page }) => {
    await keepOnly(page, ['Oceania']);
    await page.getByRole('switch', { name: 'Só países soberanos' }).click();
    await select(page.getByRole('radio', { name: '5' }));
    await startButton(page).click();
    for (let i = 0; i < 5; i++) {
      const { code } = await currentQuestion(page);
      await answerCorrectly(page, code);
    }
    await page.getByRole('button', { name: 'Mudar configuração' }).click();

    await expect(page.getByRole('heading', { name: 'Configure sua rodada' })).toBeFocused();
    await expect(chip(page, 'Oceania')).toBeChecked();
    await expect(chip(page, 'Europa')).not.toBeChecked();
    await expect(page.getByRole('switch', { name: 'Só países soberanos' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(page.getByRole('radio', { name: '5' })).toBeChecked();
    await expect(summary(page)).toHaveText('14 bandeiras selecionadas · Rodada de 5 perguntas');
  });

  test('só com o teclado: configura, exclui uma bandeira e começa', async ({ page }) => {
    // África: Tab até o chip e Espaço para desmarcar.
    await tabTo(page, chip(page, 'África'));
    await page.keyboard.press('Space');
    await expect(chip(page, 'África')).not.toBeChecked();

    await tabTo(page, page.getByRole('switch', { name: 'Só países soberanos' }));
    await page.keyboard.press('Space');
    await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'true');

    await tabTo(page, page.getByRole('radio', { name: '10' }));
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: '20' })).toBeChecked();

    await tabTo(page, page.locator('summary'));
    await page.keyboard.press('Enter');
    await tabTo(page, page.getByRole('searchbox', { name: 'Buscar bandeira' }));
    await page.keyboard.type('brasil');
    await tabTo(page, flagList(page).getByRole('checkbox', { name: 'Brasil' }));
    await page.keyboard.press('Space');
    await expect(flagList(page).getByRole('checkbox', { name: 'Brasil' })).not.toBeChecked();

    await tabTo(page, startButton(page));
    await page.keyboard.press('Enter');
    await expect(options(page)).toHaveCount(4);
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
  });
});
