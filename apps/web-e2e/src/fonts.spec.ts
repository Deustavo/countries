import { expect, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { mockPlayers } from './match-api';

const FONT = 'Fredoka Variable';

/**
 * Textos visíveis cuja fonte não é a Fredoka, fora a faixa de código. Confere também se a fonte
 * carregada tem as letras do texto: sem isso, o navegador usaria outra para as que faltam.
 */
const textsInOtherFonts = (page: Page) =>
  page.evaluate(async (font) => {
    await document.fonts.ready;
    const wrong: string[] = [];
    const check = (element: Element, text: string) => {
      const { fontFamily, fontWeight } = getComputedStyle(element);
      const first = fontFamily.split(',')[0].replaceAll('"', '');
      // Só letras e números: o espaço e o hífen também estão na faixa hebraica da fonte, que nunca
      // é carregada.
      const letters = text.replace(/[^\p{L}\p{N}]/gu, '');
      if (first !== font || !document.fonts.check(`${fontWeight} 16px "${font}"`, letters))
        wrong.push(`${fontFamily}: ${text}`);
    };
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const { parentElement: parent, textContent } = texts.currentNode;
      const text = textContent?.trim();
      if (!text || !parent || parent.closest('script, style, .font-mono')) continue;
      check(parent, text);
    }
    for (const input of document.querySelectorAll('input[type="text"], input[type="search"]'))
      check(input, 'São Tomé e Príncipe');
    return wrong;
  }, FONT);

test('todos os textos usam a Fredoka, que vem do próprio site', async ({ page, baseURL }) => {
  const fonts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'font') fonts.push(request.url());
  });
  await storeGameConfig(page, { questionTypes: ['type-name'], size: 5 });
  await mockPlayers(page);

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await textsInOtherFonts(page)).toEqual([]);

  await page.goto('/jogos/bandeiras/configurar');
  await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
  expect(await textsInOtherFonts(page)).toEqual([]);

  await page.goto('/jogos/bandeiras');
  await expect(page.getByRole('textbox')).toBeVisible();
  expect(await textsInOtherFonts(page)).toEqual([]);
  // A faixa de código é a única exceção.
  await expect(page.locator('.font-mono')).toHaveCSS('font-family', /^"?Cousine/);

  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Não sei' }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();
  }
  await expect(page.getByText(/de 5 acertos/)).toBeVisible();
  expect(await textsInOtherFonts(page)).toEqual([]);

  expect(fonts.some((url) => /fredoka/i.test(url))).toBe(true);
  for (const url of fonts) expect(new URL(url).origin).toBe(new URL(baseURL ?? '').origin);
});

test('nomes com acentos aparecem inteiros em Fredoka', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async (font) => {
    const faces = await document.fonts.load(`600 20px "${font}"`, 'São Tomé e Príncipe');
    // Cada letra precisa estar na faixa de uma das fontes carregadas.
    const ranges = faces.flatMap((face) =>
      face.unicodeRange.split(',').map((range) => {
        const [start, end = start] = range.trim().replace(/^U\+/i, '').split('-');
        return [parseInt(start, 16), parseInt(end, 16)];
      }),
    );
    return [...'São Tomé e Príncipe'].filter((letter) => {
      const code = letter.codePointAt(0) ?? 0;
      return !ranges.some(([start, end]) => code >= start && code <= end);
    });
  }, FONT);
  expect(loaded).toEqual([]);
});
