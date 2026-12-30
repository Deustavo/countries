import type { Page } from '@playwright/test';

/** Espera a folha do jogo terminar de subir; antes disso, as posições na tela ainda mudam. */
export async function sheetOpened(page: Page) {
  await page.locator('[data-game-sheet]').evaluate(async (sheet) => {
    await Promise.all(sheet.getAnimations().map((animation) => animation.finished));
  });
}
