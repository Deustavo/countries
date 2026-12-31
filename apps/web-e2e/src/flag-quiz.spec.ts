import { getCountries, getCountry } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { openAdvanced, storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

const options = (page: Page) =>
  page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
/** Nome exato: por trecho, "Dominica" também acharia "República Dominicana". */
const optionNamed = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Opções de resposta' })
    .getByRole('button', { name, exact: true });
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
    ? optionNamed(page, name)
    : options(page).filter({ hasNotText: name }).first();
  await option.click();
  return name;
}

/** Responde sem a rolagem automática do Playwright, que mascararia problemas de posição. */
async function answerWithoutScrolling(page: Page, correct: boolean) {
  const name = await correctName(page);
  const option = correct
    ? optionNamed(page, name)
    : options(page).filter({ hasNotText: name }).first();
  await option.evaluate((button: HTMLButtonElement) => button.click());
}

/** Posição e tamanho na tela; falha se o elemento não estiver visível. */
async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error('elemento não visível');
  return result;
}

function feedbackText(correct: boolean): string {
  return correct ? 'Mandou bem!' : 'Resposta correta';
}

test.describe('jogo de bandeiras', () => {
  test.beforeEach(async ({ page }) => {
    await storeGameConfig(page);
    await page.goto('/jogos/bandeiras');
    await expect(options(page)).toHaveCount(4);
    // O foco no título indica que os atalhos de teclado também já estão ativos.
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
    await sheetOpened(page);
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
    await expect(optionNamed(page, `${name} (resposta correta)`)).toBeVisible();
    for (const option of await options(page).all()) {
      await expect(option).toHaveAttribute('aria-disabled', 'true');
    }
  });

  test('ao acertar, carimba a bandeira e tira o carimbo ao continuar', async ({ page }) => {
    const stamp = page.getByText(/^Visto (concedido|negado)/);
    await expect(stamp).toHaveCount(0);
    const name = await answer(page, true);
    await expect(stamp).toHaveText(`Visto concedido${name}`);
    await expect(stamp).toBeInViewport();
    await expect(options(page).getByText('certa', { exact: true })).toHaveCount(1);
    await expect(options(page).getByText('sua resposta', { exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(stamp).toHaveCount(0);
  });

  test('ao errar, o carimbo e as opções mostram o resultado sem depender da cor', async ({
    page,
  }) => {
    const name = await answer(page, false);
    await expect(page.getByText(/^Visto (concedido|negado)/)).toHaveText(`Visto negado${name}`);
    // A primeira opção errada foi a escolhida.
    const chosen = options(page).filter({ hasNotText: name }).first();
    await expect(chosen.getByText('sua resposta', { exact: true })).toBeVisible();
    const right = options(page).filter({ has: page.getByText('certa', { exact: true }) });
    await expect(right).toHaveCount(1);
    await expect(right).toContainText(name);
    await expect(options(page).getByText('sua resposta', { exact: true })).toHaveCount(1);
  });

  test('no desktop, a bandeira fica à esquerda do título e das opções', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const flag = await box(page.locator('main img'));
    const title = await box(page.getByRole('heading', { level: 1 }));
    const group = await box(page.getByRole('group', { name: 'Opções de resposta' }));
    expect(flag.x + flag.width).toBeLessThan(Math.min(title.x, group.x));
    expect(title.y + title.height).toBeLessThanOrEqual(group.y);
  });

  test('no celular, a bandeira fica acima do título, e ele, acima das opções', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 839 });
    const flag = await box(page.locator('main img'));
    const title = await box(page.getByRole('heading', { level: 1 }));
    const group = await box(page.getByRole('group', { name: 'Opções de resposta' }));
    expect(flag.y + flag.height).toBeLessThanOrEqual(title.y);
    expect(title.y + title.height).toBeLessThanOrEqual(group.y);
  });

  for (const correct of [true, false]) {
    test(`"Continuar" aparece dentro da tela, sem rolar, ao ${correct ? 'acertar' : 'errar'}`, async ({
      page,
    }) => {
      await answerWithoutScrolling(page, correct);
      await expect(page.getByRole('button', { name: 'Continuar' })).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  }

  for (const correct of [true, false]) {
    test(`o painel de feedback não desloca a tela ao ${correct ? 'acertar' : 'errar'}`, async ({
      page,
    }) => {
      // Mede a cada quadro, para pegar também deslocamentos só durante a animação.
      await page.evaluate(() => {
        const samples: string[] = [];
        Object.assign(window, { layoutSamples: samples });
        const sample = () => {
          const position = (selector: string) => {
            const rect = document.querySelector(selector)?.getBoundingClientRect();
            return [rect?.left, rect?.top];
          };
          samples.push(
            JSON.stringify({
              title: position('main h1'),
              flag: position('main img'),
              options: position('main [role="group"]'),
              pageHeight: document.documentElement.scrollHeight,
            }),
          );
          requestAnimationFrame(sample);
        };
        sample();
      });
      await answerWithoutScrolling(page, correct);
      await expect(page.getByRole('button', { name: 'Continuar' })).toBeFocused();
      await page.waitForTimeout(700);

      const samples = await page.evaluate(
        () => (window as unknown as { layoutSamples: string[] }).layoutSamples,
      );
      expect([...new Set(samples)]).toHaveLength(1);
    });
  }

  test('progresso: marcas de acerto e erro e a posição da pergunta', async ({ page }) => {
    const marks = () =>
      progress(page)
        .locator('[data-mark]')
        .evaluateAll((all) => all.map((mark) => mark.getAttribute('data-mark')));
    await expect(page.getByText('1 de 10')).toBeVisible();
    for (const correct of [true, false]) {
      await answer(page, correct);
      await page.getByRole('button', { name: 'Continuar' }).click();
    }
    await expect(page.getByText('3 de 10')).toBeVisible();
    expect(await marks()).toEqual([
      'correct',
      'wrong',
      'current',
      ...Array<string>(7).fill('pending'),
    ]);
  });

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
    await expect(page.getByRole('heading', { name: /^Resultado da rodada/ })).toBeFocused();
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
});

test.describe('celulares pequenos', () => {
  // Só nomes curtos: com os mais longos, as opções ocupam mais linhas.
  const excluded = getCountries()
    .filter((c) => c.name.length > 10)
    .map((c) => c.code);

  for (const [width, height, size] of [
    [320, 568, 5],
    [360, 640, 5],
    [375, 667, 5],
    [320, 568, 'endless'],
  ] as const) {
    test(`o feedback não cobre as opções em ${width}×${height}, tamanho ${size}`, async ({
      page,
    }) => {
      await storeGameConfig(page, { excluded, size });
      await page.setViewportSize({ width, height });
      await page.goto('/jogos/bandeiras');
      await expect(options(page)).toHaveCount(4);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await sheetOpened(page);
      await answerWithoutScrolling(page, false);
      const next = page.getByRole('button', { name: 'Continuar' });
      await expect(next).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => window.scrollY)).toBe(0);

      const group = await box(page.getByRole('group', { name: 'Opções de resposta' }));
      const panel = page.getByRole('region', { name: 'Resultado da resposta' });
      // O painel sobe com animação: espera ele encostar no pé da tela.
      await expect
        .poll(async () => {
          const { y, height: panelHeight } = await box(panel);
          return Math.round(y + panelHeight);
        })
        .toBe(height);
      expect(group.y + group.height).toBeLessThanOrEqual((await box(panel)).y);
    });
  }
});

test.describe('sem rolagem horizontal', () => {
  /** Quanto a página passa da largura da tela. */
  const overflow = (page: Page, width: number) =>
    page.evaluate((w) => Math.max(0, document.documentElement.scrollWidth - w), width);

  for (const width of [320, 768, 1280]) {
    test(`pergunta, resultado e configuração em ${width} px`, async ({ page }) => {
      await storeGameConfig(page);
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/jogos/bandeiras');
      await expect(options(page)).toHaveCount(4);
      expect(await overflow(page, width)).toBe(0);

      // Mede a cada quadro, para incluir as animações do carimbo e das opções.
      await page.evaluate((w) => {
        const state = { maxOverflow: 0 };
        Object.assign(window, { overflowState: state });
        const sample = () => {
          const extra = document.documentElement.scrollWidth - w;
          state.maxOverflow = Math.max(state.maxOverflow, extra);
          requestAnimationFrame(sample);
        };
        sample();
      }, width);
      for (let i = 0; i < 10; i++) {
        await answer(page, false);
        // Na primeira, espera as animações terminarem.
        if (i === 0) await page.waitForTimeout(700);
        await page.getByRole('button', { name: 'Continuar' }).click();
      }
      await expect(page.getByText(/de 10 acertos/)).toBeVisible();
      await expect(page.getByRole('listitem')).toHaveCount(10);
      expect(
        await page.evaluate(
          () => (window as unknown as { overflowState: { maxOverflow: number } }).overflowState,
        ),
      ).toEqual({ maxOverflow: 0 });
      expect(await overflow(page, width)).toBe(0);

      await page.getByRole('button', { name: 'Mudar configuração' }).click();
      await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
      expect(await overflow(page, width)).toBe(0);
      await openAdvanced(page);
      expect(await overflow(page, width)).toBe(0);
      await page.getByRole('button', { name: /^Escolher bandeiras/ }).click();
      await expect(page.getByRole('checkbox', { name: 'Brasil' })).toBeAttached();
      expect(await overflow(page, width)).toBe(0);
    });
  }
});

test.describe('nomes mais longos do catálogo', () => {
  test.beforeEach(async ({ page }) => {
    // Só os 4 maiores nomes no conjunto: toda pergunta os mostra, e a rodada passa por todos.
    const byLength = [...getCountries()].sort((a, b) => b.name.length - a.name.length);
    const excluded = byLength.slice(4).map((c) => c.code);
    await storeGameConfig(page, { excluded, size: 5 });
  });

  for (const width of [768, 1024, 1280]) {
    test(`errar não desloca a tela em ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 768 });
      await page.goto('/jogos/bandeiras');
      const layout = async () => ({
        title: await box(page.getByRole('heading', { level: 1 })),
        flag: await box(page.getByRole('img', { name: 'Bandeira a identificar' })),
        options: await box(page.getByRole('group', { name: 'Opções de resposta' })),
        pageHeight: await page.evaluate(() => document.documentElement.scrollHeight),
      });
      await expect(progress(page)).toHaveAttribute('aria-valuemax', '4');
      await sheetOpened(page);
      for (let question = 0; question < 4; question++) {
        await expect(options(page)).toHaveCount(4);
        const before = await layout();
        await answerWithoutScrolling(page, false);
        await expect(page.getByRole('button', { name: 'Continuar' })).toBeFocused();
        expect(await layout()).toEqual(before);
        await page.keyboard.press('Enter');
      }
    });
  }
});
