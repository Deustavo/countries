import { getCountries, getCountry } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

type NewType = 'name-to-flag' | 'type-name' | 'match-pairs';
const NEW_TYPES: NewType[] = ['name-to-flag', 'type-name', 'match-pairs'];

const TITLES = {
  'flag-to-name': 'Qual é o país desta bandeira?',
  'name-to-flag': 'Qual é a bandeira deste país?',
  'type-name': 'Escreva o nome do país desta bandeira',
  'match-pairs': 'Ligue cada bandeira ao seu país',
};

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const buttons = (page: Page, group: string) =>
  page.getByRole('group', { name: group, exact: true }).getByRole('button');
const options = (page: Page) => buttons(page, 'Opções de resposta');
const flags = (page: Page) => buttons(page, 'Bandeiras');
const names = (page: Page) => buttons(page, 'Países');
const field = (page: Page) => page.getByRole('textbox', { name: 'Nome do país da bandeira' });
const panel = (page: Page) => page.getByRole('region', { name: 'Resultado da resposta' });
const status = (page: Page) => panel(page).getByRole('status');
/** Aviso das tentativas, junto ao campo. */
const hint = (page: Page) => page.locator('main form').getByRole('status');
const progress = (page: Page) => page.getByRole('progressbar', { name: 'Progresso da rodada' });
const next = (page: Page) => page.getByRole('button', { name: 'Continuar' });
const stamp = (page: Page) => page.getByText(/^Visto (concedido|negado)/);

async function nameOfFlag(image: Locator): Promise<string> {
  const src = (await image.getAttribute('src')) ?? '';
  const country = getCountry(src.replace('/flags/', '').replace('.svg', ''));
  if (!country) throw new Error(`bandeira desconhecida: ${src}`);
  return country.name;
}

/** Nomes que nunca são certos; tantos quantas as tentativas do padrão. */
const WRONG_NAMES = ['Atlântida', 'Lemúria', 'Eldorado'];

/** Clica sem a rolagem automática do Playwright, que mascararia problemas de posição. */
const click = (locator: Locator) =>
  locator.evaluate((element: HTMLButtonElement) => element.click());

/** Posição, na outra coluna, do nome de cada bandeira. */
async function pairPositions(page: Page): Promise<number[]> {
  await expect(flags(page)).toHaveCount(4);
  const shown = (await names(page).allInnerTexts()).map((t) => t.replace(/^\d\s*/, '').trim());
  const images = await flags(page).locator('img').all();
  return Promise.all(images.map(async (image) => shown.indexOf(await nameOfFlag(image))));
}

/** Responde à pergunta exibida, de qualquer tipo; devolve os países que vão para a revisão. */
async function answer(page: Page, correct: boolean): Promise<string[]> {
  const heading = await title(page).innerText();
  if (heading === TITLES['match-pairs']) {
    const positions = await pairPositions(page);
    const all = await Promise.all((await flags(page).locator('img').all()).map(nameOfFlag));
    if (!correct) {
      await click(flags(page).nth(0));
      await click(names(page).nth(positions[1]));
    }
    for (const [i, position] of positions.entries()) {
      await click(flags(page).nth(i));
      await click(names(page).nth(position));
    }
    return correct ? [] : [all[0], all[1]];
  }
  if (heading === TITLES['name-to-flag']) {
    const asked = await page.locator('main h1 + div p').innerText();
    for (const option of await options(page).all()) {
      if (((await nameOfFlag(option.locator('img'))) === asked) === correct) {
        await click(option);
        break;
      }
    }
    return correct ? [] : [asked];
  }
  const name = await nameOfFlag(page.getByRole('img', { name: 'Bandeira a identificar' }));
  if (heading === TITLES['type-name']) {
    if (correct) {
      await field(page).fill(name);
      await field(page).press('Enter');
    }
    // Gasta todas as tentativas: a pergunta só conta como erro na última.
    else {
      for (const wrong of WRONG_NAMES) {
        await expect(panel(page)).toHaveCount(0);
        await field(page).fill(wrong);
        await field(page).press('Enter');
        await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
      }
    }
  } else {
    const option = correct
      ? page.getByRole('button', { name, exact: true })
      : options(page).filter({ hasNotText: name }).first();
    await click(option);
  }
  return correct ? [] : [name];
}

async function openRound(page: Page, config: Parameters<typeof storeGameConfig>[1]) {
  await storeGameConfig(page, config);
  await page.goto('/jogos/bandeiras');
  const header = page.getByRole('button', { name: 'Encerrar' });
  await expect(config?.size === 'endless' ? header : progress(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await sheetOpened(page);
}

async function box(locator: Locator) {
  const result = await locator.boundingBox();
  if (!result) throw new Error('elemento não visível');
  return result;
}

for (const type of NEW_TYPES) {
  test(`rodada completa só de "${type}": erros, acertos e resultado`, async ({ page }) => {
    await openRound(page, { questionTypes: [type], size: 5 });
    const review: string[] = [];
    for (let i = 0; i < 5; i++) {
      await expect(title(page)).toHaveText(TITLES[type]);
      const correct = i % 2 === 0;
      review.push(...(await answer(page, correct)));
      await expect(status(page)).toContainText(correct ? 'Mandou bem!' : 'Não foi dessa vez');
      await expect(stamp(page)).toHaveCount(type === 'match-pairs' ? 0 : 1);
      await expect(progress(page)).toHaveAttribute('aria-valuenow', String(i + 1));
      await next(page).click();
    }
    await expect(page.getByText(/de 5 acertos/)).toHaveText('3 de 5 acertos');
    await expect(page.getByRole('listitem')).toHaveText([...new Set(review)]);
  });

  const sizes: [width: number, height: number, size: number | 'endless'][] = [
    [412, 839, 5],
    [1280, 800, 5],
    [320, 568, 'endless'],
    [1280, 800, 'endless'],
  ];
  // Só "Escrever o nome" muda antes do feedback, a cada tentativa errada.
  if (type === 'type-name') sizes.push([320, 568, 5]);

  for (const [width, height, size] of sizes) {
    for (const correct of [true, false]) {
      const round = size === 'endless' ? ' na rodada infinita' : '';
      test(`"${type}" em ${width}×${height}${round}: nada se move ao ${correct ? 'acertar' : 'errar'}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height });
        await openRound(page, { questionTypes: [type], size });
        // Mede a cada quadro, para pegar também deslocamentos só durante as animações.
        await page.evaluate(() => {
          const samples: string[] = [];
          Object.assign(window, { layoutSamples: samples });
          const sample = () => {
            const areas = document.querySelectorAll(
              'main h1, main h1 + div, main [role="group"], main form, main form :is(input, button, [role="status"])',
            );
            const positions = [...areas].map((area) => {
              const { left, top, width, height } = area.getBoundingClientRect();
              // O tremor do campo errado é de propósito: desconta só o deslocamento dele.
              const box = area.matches('input') ? area.parentElement : null;
              const shake = box ? new DOMMatrix(getComputedStyle(box).transform).m41 : 0;
              // Durante a animação, o navegador devolve 495,99994 em vez de 496.
              return [left - shake, top, width, height].map((n) => Math.round(n * 100) / 100);
            });
            // Do placar, só o lugar: a largura do texto muda com o número de acertos.
            const header = [...document.querySelectorAll('header button, header p')].map((e) => {
              const { left, top, height } = e.getBoundingClientRect();
              return [left, top, height];
            });
            samples.push(
              JSON.stringify([positions, header, document.documentElement.scrollHeight]),
            );
            requestAnimationFrame(sample);
          };
          sample();
        });
        await answer(page, correct);
        await expect(next(page)).toBeFocused();
        await expect(next(page)).toBeInViewport({ ratio: 1 });
        await page.waitForTimeout(700);
        const samples = await page.evaluate(
          () => (window as unknown as { layoutSamples: string[] }).layoutSamples,
        );
        expect([...new Set(samples)]).toHaveLength(1);
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
      });
    }
  }

  for (const width of [320, 768, 1280]) {
    test(`"${type}" com os maiores nomes não rola na horizontal em ${width} px`, async ({
      page,
    }) => {
      const longest = [...getCountries()].sort((a, b) => b.name.length - a.name.length);
      await page.setViewportSize({ width, height: 800 });
      await openRound(page, {
        questionTypes: [type],
        excluded: longest.slice(4).map((c) => c.code),
        size: 5,
      });
      const overflow = () =>
        page.evaluate((w) => {
          const texts = [...document.querySelectorAll('main button, main p, main h1')];
          return {
            page: Math.max(0, document.documentElement.scrollWidth - w),
            // `sr-only` tem 1 px e sempre "vaza".
            cut: texts.filter((e) => e.clientWidth > 1 && e.scrollWidth > e.clientWidth).length,
          };
        }, width);
      for (let i = 0; i < 4; i++) {
        await expect(page.getByText(`${i + 1} de 4`)).toBeVisible();
        expect(await overflow()).toEqual({ page: 0, cut: 0 });
        await answer(page, false);
        await expect(next(page)).toBeVisible();
        expect(await overflow()).toEqual({ page: 0, cut: 0 });
        await next(page).click();
      }
    });
  }
}

for (const [type, size] of [
  ['name-to-flag', 5],
  ['match-pairs', 5],
  ['name-to-flag', 'endless'],
  ['match-pairs', 'endless'],
] as const) {
  const round = size === 'endless' ? ', na rodada infinita' : '';
  test(`"${type}": o feedback não cobre as respostas em 320×568${round}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    const excluded = getCountries()
      .filter((c) => c.name.length > 10)
      .map((c) => c.code);
    await openRound(page, { questionTypes: [type], excluded, size });
    await answer(page, false);
    await expect
      .poll(async () => {
        const { y, height } = await box(panel(page));
        return Math.round(y + height);
      })
      .toBe(568);
    const group = await box(page.locator('main [role="group"]').last());
    expect(group.y + group.height).toBeLessThanOrEqual((await box(panel(page))).y);
  });
}

for (const [width, height, codes, ratio] of [
  [390, 844, ['BR', 'PE', 'CU', 'FR'], 2],
  [1280, 800, ['BR', 'PE', 'CU', 'FR'], 2],
  [320, 568, ['CD', 'GS', 'IO', 'TF'], 1.2],
] as const) {
  test(`"name-to-flag": o nome do país se destaca em ${width}×${height} (${codes[0]})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const excluded = getCountries()
      .map((c) => c.code)
      .filter((code) => !(codes as readonly string[]).includes(code));
    await openRound(page, { questionTypes: ['name-to-flag'], excluded, size: 5 });
    const fontSize = (locator: Locator) =>
      locator.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
    const name = await fontSize(page.locator('main h1 + div p'));
    expect(name).toBeGreaterThanOrEqual(ratio * (await fontSize(title(page))));
  });
}

test('rodada misturada, com o padrão: 10 perguntas e cada tipo 2 ou 3 vezes', async ({ page }) => {
  await page.goto('/jogos/bandeiras');
  await expect(progress(page)).toHaveAttribute('aria-valuemax', '10');
  const seen: string[] = [];
  for (let i = 0; i < 10; i++) {
    await expect(page.getByText(`${i + 1} de 10`)).toBeVisible();
    seen.push(await title(page).innerText());
    await answer(page, true);
    await next(page).click();
  }
  for (const text of Object.values(TITLES)) {
    const count = seen.filter((t) => t === text).length;
    expect([2, 3], text).toContain(count);
  }
  await expect(page.getByText(/de 10 acertos/)).toHaveText('10 de 10 acertos');
});

test('escrever: "Holanda" é aceito, e o Enter mantido pressionado não continua', async ({
  page,
}) => {
  const kept = ['NL', 'US', 'CZ', 'GB'];
  const excluded = getCountries()
    .map((c) => c.code)
    .filter((c) => !kept.includes(c));
  await openRound(page, { questionTypes: ['type-name'], excluded, size: 5 });
  let accepted = false;
  for (let i = 0; i < 4; i++) {
    await expect(field(page)).toBeFocused();
    const name = await nameOfFlag(page.getByRole('img', { name: 'Bandeira a identificar' }));
    if (name === 'Países Baixos') {
      await page.keyboard.type('Holanda');
      await page.keyboard.down('Enter');
      await expect(next(page)).toBeFocused();
      // Pressionar de novo sem soltar gera eventos de repetição.
      for (let repeat = 0; repeat < 3; repeat++) await page.keyboard.down('Enter');
      await expect(status(page)).toContainText('Mandou bem!');
      await expect(status(page)).toContainText('No jogo: Países Baixos');
      await page.keyboard.up('Enter');
      accepted = true;
    } else {
      await page.keyboard.type(name);
      await page.keyboard.press('Enter');
    }
    await expect(next(page)).toBeFocused();
    await page.keyboard.press('Enter');
  }
  expect(accepted).toBe(true);
  await expect(page.getByText(/de 4 acertos/)).toHaveText('4 de 4 acertos');
});

for (const size of [5, 'endless'] as const)
  test(`escrever, tamanho ${size}: o feedback não cobre o campo, e o aviso cabe em uma linha em 320×568`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await openRound(page, { questionTypes: ['type-name'], size });
    await field(page).fill('Atlântida');
    await field(page).press('Enter');
    await expect(hint(page)).toHaveText('Nome errado. Restam 2 tentativas');
    const { height } = await box(hint(page));
    expect(height).toBe(20);
    for (const button of ['Verificar', 'Não sei']) {
      await expect(page.getByRole('button', { name: button })).toBeInViewport({ ratio: 1 });
    }

    await page.getByRole('button', { name: 'Não sei' }).click();
    await expect
      .poll(async () => {
        const result = await box(panel(page));
        return Math.round(result.y + result.height);
      })
      .toBe(568);
    const input = await box(field(page));
    expect(input.y + input.height).toBeLessThanOrEqual((await box(panel(page))).y);
  });

test('escrever: aceita o nome em inglês e informa o nome do jogo', async ({ page }) => {
  const english: Record<string, string> = {
    Alemanha: 'germany',
    Brasil: 'Brazil',
    Escócia: 'SCOTLAND',
    'Estados Unidos': 'usa',
  };
  const excluded = getCountries()
    .filter((c) => !(c.name in english))
    .map((c) => c.code);
  await openRound(page, { questionTypes: ['type-name'], excluded, size: 5 });
  for (let i = 0; i < 4; i++) {
    await expect(page.getByText(`${i + 1} de 4`)).toBeVisible();
    const name = await nameOfFlag(page.getByRole('img', { name: 'Bandeira a identificar' }));
    await page.keyboard.type(english[name]);
    await page.keyboard.press('Enter');
    await expect(status(page)).toContainText('Mandou bem!');
    await expect(status(page)).toContainText(`No jogo: ${name}`);
    await page.keyboard.press('Enter');
  }
  await expect(page.getByText(/de 4 acertos/)).toHaveText('4 de 4 acertos');
});

test('escrever: errar, acertar na 2ª tentativa e esgotar as 3 na pergunta seguinte', async ({
  page,
}) => {
  await openRound(page, { questionTypes: ['type-name'], size: 5 });
  const image = page.getByRole('img', { name: 'Bandeira a identificar' });
  const first = await nameOfFlag(image);
  await expect(hint(page)).toHaveText('Você tem 3 tentativas');

  await field(page).fill('Atlântida');
  await page.getByRole('button', { name: 'Verificar' }).click();
  await expect(hint(page)).toHaveText('Nome errado. Restam 2 tentativas');
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue('');
  await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(panel(page)).toHaveCount(0);
  await expect(stamp(page)).toHaveCount(0);
  await expect(progress(page)).toHaveAttribute('aria-valuenow', '0');

  await page.keyboard.type('B');
  await expect(hint(page)).toHaveText('Restam 2 tentativas');
  await expect(field(page)).not.toHaveAttribute('aria-invalid');
  await field(page).fill(first);
  await page.keyboard.press('Enter');
  await expect(status(page)).toContainText('Mandou bem!');
  await page.keyboard.press('Enter');

  await expect(page.getByText('2 de 5')).toBeVisible();
  await expect(hint(page)).toHaveText('Você tem 3 tentativas');
  const [second] = await answer(page, false);
  await expect(status(page)).toContainText(`Resposta correta: ${second}`);
  await next(page).click();

  for (let i = 3; i <= 5; i++) {
    await expect(page.getByText(`${i} de 5`)).toBeVisible();
    await answer(page, true);
    await next(page).click();
  }
  await expect(page.getByText(/de 5 acertos/)).toHaveText('4 de 5 acertos');
  await expect(page.getByRole('listitem')).toHaveText([second]);
});

test('escrever: Enter mantido pressionado num nome errado gasta só uma tentativa', async ({
  page,
}) => {
  await openRound(page, { questionTypes: ['type-name'], size: 5 });
  await expect(field(page)).toBeFocused();
  await page.keyboard.type('Atlântida');
  // Pressionar de novo sem soltar gera eventos de repetição.
  for (let i = 0; i < 6; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(hint(page)).toHaveText('Nome errado. Restam 2 tentativas');
  await expect(panel(page)).toHaveCount(0);
});

test('ligar os pares só com o teclado, com um erro no caminho', async ({ page }) => {
  await openRound(page, { questionTypes: ['match-pairs'], size: 5 });
  const positions = await pairPositions(page);
  await page.keyboard.press('1');
  await page.keyboard.press(String(positions[1] + 5));
  await expect(flags(page).nth(0)).toHaveAccessibleName(/par errado/);
  for (const [i, position] of positions.entries()) {
    await page.keyboard.press(String(i + 1));
    await page.keyboard.press(String(position + 5));
  }
  await expect(status(page)).toContainText('Você errou 1 ligação');
  await page.keyboard.press('Enter');
  await expect(page.getByText('2 de 5')).toBeVisible();
});

test.describe('movimento reduzido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('o par errado fica vermelho sem tremer', async ({ page }) => {
    await openRound(page, { questionTypes: ['match-pairs'], size: 5 });
    const positions = await pairPositions(page);
    await click(flags(page).nth(0));
    await click(names(page).nth(positions[1]));
    for (const tile of [flags(page).nth(0), names(page).nth(positions[1])]) {
      await expect(tile).toHaveAccessibleName(/par errado/);
      await expect(tile).toHaveCSS('animation-name', 'none');
    }
  });
});

test.describe('posição do conteúdo', () => {
  test('no desktop, cada tipo usa as duas páginas', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openRound(page, { questionTypes: ['name-to-flag'], size: 5 });
    const name = await box(page.locator('main h1 + div p'));
    const cells = await Promise.all((await options(page).all()).map(box));
    expect(name.x + name.width).toBeLessThan(640);
    for (const cell of cells) expect(cell.x).toBeGreaterThan(640);
    // Duas linhas de duas.
    expect(new Set(cells.map((c) => Math.round(c.x))).size).toBe(2);
    expect(new Set(cells.map((c) => Math.round(c.y))).size).toBe(2);

    // O carimbo não cobre o nome nem as bandeiras.
    await answer(page, false);
    await page.waitForTimeout(500);
    const mark = await box(stamp(page));
    expect(mark.y).toBeGreaterThanOrEqual(name.y + name.height);
    expect(mark.x + mark.width).toBeLessThan(Math.min(...cells.map((c) => c.x)));
  });

  for (const [width, height] of [
    [1280, 800],
    [412, 839],
  ]) {
    test(`pares em ${width} px: bandeiras à esquerda, nomes à direita, linhas alinhadas`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openRound(page, { questionTypes: ['match-pairs'], size: 5 });
      const left = await Promise.all((await flags(page).all()).map(box));
      const right = await Promise.all((await names(page).all()).map(box));
      for (const [i, flag] of left.entries()) {
        expect(flag.x + flag.width).toBeLessThan(right[i].x);
        expect(flag.y).toBeCloseTo(right[i].y, 0);
        expect(flag.height).toBeCloseTo(right[i].height, 0);
      }
    });
  }

  for (const [width, height] of [
    [412, 839],
    [320, 568],
  ]) {
    for (const long of [false, true]) {
      const names = long ? 'os maiores nomes' : 'nomes curtos';
      test(`em ${width}×${height}, com ${names}, o carimbo de "Escolher a bandeira" não cobre o nome, o título nem as opções`, async ({
        page,
      }) => {
        const sorted = [...getCountries()].sort((a, b) => a.name.length - b.name.length);
        const excluded = (long ? sorted.slice(0, -4) : sorted.slice(4)).map((c) => c.code);
        await page.setViewportSize({ width, height });
        await openRound(page, { questionTypes: ['name-to-flag'], excluded, size: 5 });
        for (let i = 0; i < 4; i++) {
          await expect(page.getByText(`${i + 1} de 4`)).toBeVisible();
          await answer(page, false);
          await page.waitForTimeout(500);
          const mark = await box(stamp(page));
          const name = await box(page.locator('main h1 + div p'));
          expect(mark.y).toBeGreaterThanOrEqual(name.y + name.height);
          expect(mark.y + mark.height).toBeLessThanOrEqual((await box(title(page))).y);
          await next(page).click();
        }
      });
    }
  }
});
