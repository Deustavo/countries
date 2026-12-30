import type { Page } from '@playwright/test';

/** Espera a página inicial terminar de subir; antes disso, as posições na tela ainda mudam. */
export async function homeOpened(page: Page) {
  await page.locator('[data-home-screen]').evaluate(async (home) => {
    await Promise.all(home.getAnimations({ subtree: true }).map((a) => a.finished));
  });
}
