import { expect, type Page, test } from '@playwright/test';
import { openAdvanced, storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';
import { mockPlayers } from './match-api';

// O Chromium sem interface esconde as barras de rolagem; sem isto o teste passaria sem
// testar nada. Roda só no projeto `chromium` (veja playwright.config.mts): em celulares
// a barra flutua sobre o conteúdo e não há espaço a reservar.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

/** Posição horizontal e largura do título e do conteúdo. */
const horizontalLayout = (page: Page) =>
  page.evaluate(() =>
    ['h1', 'main'].map((selector) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`não encontrado: ${selector}`);
      const { left, width } = element.getBoundingClientRect();
      return { selector, left, width };
    }),
  );

const scrolls = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);

/** Faz o conteúdo passar da altura da tela, ou voltar a caber nela. */
const setTall = (page: Page, tall: boolean) =>
  page.evaluate((value) => {
    document.body.style.minHeight = value ? '300vh' : '';
  }, tall);

/** Textos, imagens e controles que passam das bordas da tela, e se há rolagem horizontal. */
const horizontalOverflow = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    // Não usa `clientWidth`: sem rolagem vertical, ele inclui o espaço reservado para a barra.
    const available = document.documentElement.getBoundingClientRect().width;
    const outside: string[] = [];
    const check = (name: string, { left, right }: DOMRect) => {
      if (left < -0.5 || right > available + 0.5) outside.push(name);
    };
    for (const element of document.querySelectorAll('main, a, button, img')) {
      check(`<${element.localName}> ${element.textContent}`, element.getBoundingClientRect());
    }
    // O texto pode vazar de um elemento que cabe na tela: mede o próprio texto.
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const text = texts.currentNode;
      // A decoração é cortada de propósito, e `sr-only` não aparece.
      if (text.parentElement?.closest('[aria-hidden="true"], .sr-only, script, style')) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      check(`texto "${text.textContent}"`, range.getBoundingClientRect());
    }
    return { scrolls: document.documentElement.scrollWidth > Math.ceil(available), outside };
  });

test.describe('tela de 320 px', () => {
  test.use({ viewport: { width: 320, height: 640 } });
  const fits = { scrolls: false, outside: [] };

  for (const path of ['/', '/jogos/bandeiras/configurar']) {
    test(`nada é cortado nem rola na horizontal em ${path}`, async ({ page }) => {
      await mockPlayers(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await horizontalOverflow(page)).toEqual(fits);
    });
  }

  test('nada é cortado nem rola na horizontal na pergunta e no feedback', async ({ page }) => {
    await storeGameConfig(page);
    await page.goto('/jogos/bandeiras');
    const options = page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
    await expect(options).toHaveCount(4);
    expect(await horizontalOverflow(page)).toEqual(fits);

    await options.first().click();
    await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();
    expect(await horizontalOverflow(page)).toEqual(fits);
  });

  test('rodada infinita: o cabeçalho cabe, mesmo com 3 dígitos em cada número', async ({
    page,
  }) => {
    await storeGameConfig(page, { size: 'endless' });
    await page.goto('/jogos/bandeiras');
    const finish = page.getByRole('button', { name: 'Encerrar' });
    await expect(finish).toBeVisible();
    await sheetOpened(page);
    expect(await horizontalOverflow(page)).toEqual(fits);
    const before = await finish.boundingBox();

    await page
      .getByRole('group', { name: 'Opções de resposta' })
      .getByRole('button')
      .first()
      .click();
    await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();
    // Jogar 100 perguntas demoraria: troca só os números na tela.
    await page.locator('header p').evaluateAll((lines) => {
      for (const line of lines) line.textContent = (line.textContent ?? '').replace(/\d+/, '888');
    });
    await expect(page.locator('header')).toContainText('Pergunta 888');
    expect(await horizontalOverflow(page)).toEqual(fits);
    expect(await finish.boundingBox()).toEqual(before);
  });
});

test.describe('espaço da barra de rolagem', () => {
  test.use({ viewport: { width: 1000, height: 1000 } });

  test.beforeEach(async ({ page }) => {
    await mockPlayers(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Confere que este navegador desenha barras que ocupam espaço.
    const barWidth = await page.evaluate(() => {
      const box = document.createElement('div');
      box.style.cssText = 'position:absolute;width:100px;height:100px;overflow-y:scroll';
      document.body.append(box);
      const width = box.offsetWidth - box.clientWidth;
      box.remove();
      return width;
    });
    expect(barWidth).toBeGreaterThan(0);
  });

  test('a página inicial e a configuração cabem na tela, sem rolagem vertical', async ({
    page,
  }) => {
    for (const path of ['/', '/jogos/bandeiras/configurar']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await scrolls(page), path).toBe(false);
    }
  });

  test('a barra aparece e some sem mover nada na horizontal', async ({ page }) => {
    expect(await scrolls(page)).toBe(false);
    const before = await horizontalLayout(page);

    await setTall(page, true);
    expect(await scrolls(page)).toBe(true);
    expect(await horizontalLayout(page)).toEqual(before);

    await setTall(page, false);
    expect(await scrolls(page)).toBe(false);
    expect(await horizontalLayout(page)).toEqual(before);
  });

  test('abrir as avançadas e "Escolher bandeiras" não move nada na horizontal', async ({
    page,
  }) => {
    await page.goto('/jogos/bandeiras/configurar');
    const toggle = page.getByRole('button', { name: /^Escolher bandeiras/ });
    await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
    expect(await scrolls(page)).toBe(false);
    const before = await horizontalLayout(page);
    await openAdvanced(page);
    await toggle.click();
    await expect.poll(() => scrolls(page)).toBe(true);
    expect(await horizontalLayout(page)).toEqual(before);
  });

  test('páginas com e sem rolagem têm a mesma largura disponível', async ({ page }) => {
    const available = () => page.evaluate(() => document.body.getBoundingClientRect().width);
    expect(await scrolls(page)).toBe(false);
    const withoutScroll = await available();

    await page.goto('/jogos/bandeiras');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await setTall(page, true);
    expect(await scrolls(page)).toBe(true);
    expect(await available()).toBe(withoutScroll);
  });
});
