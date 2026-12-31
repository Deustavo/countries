import { expect, type Page } from '@playwright/test';

type StoredConfig = {
  questionTypes?: ('flag-to-name' | 'name-to-flag' | 'type-name' | 'match-pairs')[];
  regions?: string[];
  excluded?: string[];
  /** `'all'` é o antigo "Todas", que o jogo só lê. */
  size?: number | 'endless' | 'all';
  maxAttempts?: 1 | 2 | 3 | 'unlimited';
  version?: number;
};

/**
 * Guarda uma configuração do jogo antes de a primeira página abrir; o que faltar usa o padrão.
 * Por padrão, só há perguntas "Escolher o país". Grava uma vez só: o que o próprio jogo
 * guardar depois vale nas páginas seguintes e ao recarregar.
 */
export async function storeGameConfig(page: Page, config: StoredConfig = {}) {
  await page.addInitScript(
    (value) => {
      if (sessionStorage.getItem('config-stored')) return;
      sessionStorage.setItem('config-stored', 'yes');
      localStorage.setItem('countries:flag-quiz:config', value);
    },
    JSON.stringify({ version: 3, questionTypes: ['flag-to-name'], ...config }),
  );
}

export const advancedToggle = (page: Page) =>
  page.getByRole('button', { name: 'Configurações avançadas' });

/** Abre "Configurações avançadas", que começa fechada ao entrar na configuração. */
export async function openAdvanced(page: Page) {
  await advancedToggle(page).click();
  await expect(advancedToggle(page)).toHaveAttribute('aria-expanded', 'true');
}
