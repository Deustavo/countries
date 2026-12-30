import { getCountry } from '@countries/countries';
import { expect, type Page, test } from '@playwright/test';

const options = (page: Page) =>
  page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
const progress = (page: Page) => page.getByRole('progressbar', { name: 'Progresso da rodada' });

/** Nome correto da bandeira exibida, a partir do arquivo SVG. */
async function correctName(page: Page): Promise<string> {
  const src = await page.getByRole('img', { name: 'Bandeira a identificar' }).getAttribute('src');
  const code = (src ?? '').replace('/flags/', '').replace('.svg', '');
  const country = getCountry(code);
  if (!country) throw new Error(`bandeira desconhecida: ${src}`);
  return country.name;
}

async function answer(page: Page, correct: boolean): Promise<string> {
  await expect(options(page)).toHaveCount(4);
  const name = await correctName(page);
  const option = correct
    ? options(page).filter({ hasText: name })
    : options(page).filter({ hasNotText: name }).first();
  await option.click();
  return name;
}

function feedbackText(correct: boolean): string {
  return correct ? 'Mandou bem!' : 'Resposta correta';
}

test.describe('jogo de bandeiras', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jogos/bandeiras');
    await expect(options(page)).toHaveCount(4);
    // O foco no título indica que os atalhos de teclado também já estão ativos.
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
  });

  test('a bandeira não revela a resposta no texto alternativo', async ({ page }) => {
    const name = await correctName(page);
    const flag = page.locator('main img');
    await expect(flag).toHaveAttribute('alt', 'Bandeira a identificar');
    await expect(flag).not.toHaveAttribute('alt', new RegExp(name));
  });

  test('ao errar, mostra a resposta correta e destaca a opção certa', async ({ page }) => {
    const name = await answer(page, false);
    await expect(page.getByRole('status')).toContainText('Não foi dessa vez');
    await expect(page.getByRole('status')).toContainText(`Resposta correta: ${name}`);
    await expect(options(page).filter({ hasText: name })).toHaveAccessibleName(/resposta correta/);
    for (const option of await options(page).all()) {
      await expect(option).toHaveAttribute('aria-disabled', 'true');
    }
  });

  for (const correct of [true, false]) {
    test(`o painel de feedback não desloca a tela ao ${correct ? 'acertar' : 'errar'}`, async ({
      page,
    }) => {
      // Mede a cada quadro, para pegar também deslocamentos só durante a animação.
      await page.evaluate(() => {
        const samples: string[] = [];
        Object.assign(window, { layoutSamples: samples });
        const sample = () => {
          const top = (selector: string) =>
            document.querySelector(selector)?.getBoundingClientRect().top;
          samples.push(
            JSON.stringify({
              title: top('main h1'),
              flag: top('main img'),
              options: top('main [role="group"]'),
              pageHeight: document.documentElement.scrollHeight,
            }),
          );
          requestAnimationFrame(sample);
        };
        sample();
      });
      // Clique sem a rolagem automática do Playwright, que mascararia o resultado.
      const name = await correctName(page);
      const option = correct
        ? options(page).filter({ hasText: name })
        : options(page).filter({ hasNotText: name }).first();
      await option.evaluate((button: HTMLButtonElement) => button.click());
      await expect(page.getByRole('button', { name: 'Continuar' })).toBeFocused();
      await page.waitForTimeout(700);

      const samples = await page.evaluate(
        () => (window as unknown as { layoutSamples: string[] }).layoutSamples,
      );
      expect([...new Set(samples)]).toHaveLength(1);
    });
  }

  test('rodada completa: 10 perguntas, resultado e jogar novamente', async ({ page }) => {
    // Erra as perguntas ímpares (1ª, 3ª…) e acerta as pares.
    const plan = Array.from({ length: 10 }, (_, i) => i % 2 === 1);
    const names: string[] = [];
    for (const [i, correct] of plan.entries()) {
      names.push(await answer(page, correct));
      await expect(page.getByRole('status')).toContainText(feedbackText(correct));
      await expect(progress(page)).toHaveAttribute('aria-valuenow', String(i + 1));
      await page.getByRole('button', { name: 'Continuar' }).click();
    }

    await expect(page.getByText(/de 10 acertos/)).toHaveText('5 de 10 acertos');
    await expect(page.getByRole('listitem')).toHaveText(names.filter((_, i) => !plan[i]));

    await page.getByRole('button', { name: 'Jogar novamente' }).click();
    await expect(progress(page)).toHaveAttribute('aria-valuenow', '0');
    await expect(options(page)).toHaveCount(4);
  });

  test('teclado: 1–4 respondem e Enter continua', async ({ page }) => {
    await page.keyboard.press('3');
    await expect(options(page).nth(2)).toHaveAccessibleName(/sua resposta/);
    await page.keyboard.press('Enter');
    await expect(progress(page)).toHaveAttribute('aria-valuenow', '1');
    await expect(page.getByRole('status')).toHaveCount(0);
    await expect(options(page).first()).not.toHaveAttribute('aria-disabled');
  });

  test('o botão de fechar volta para a página inicial', async ({ page }) => {
    await page.getByRole('link', { name: 'Sair da rodada' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: 'Bandeiras' })).toBeVisible();
  });
});
