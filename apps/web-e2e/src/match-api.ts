import type { Page } from '@playwright/test';

/** Quantas pessoas há em cada jogo, pelo nome do jogo na API. */
type Players = { flags: number; map: number };

/**
 * Responde à consulta `/players` no lugar da API, ou a deixa fora do ar com `'offline'`. Chame antes
 * de abrir a página: sem a API, "Jogar online" fica desabilitado. Chamar de novo na mesma página
 * troca a resposta das próximas consultas.
 */
export async function mockPlayers(
  page: Page,
  players: Players | 'offline' = { flags: 12, map: 1 },
) {
  // No Playwright, a rota registrada por último vale primeiro.
  await page.route('**/players', (route) =>
    players === 'offline'
      ? route.abort()
      : route.fulfill({
          // A API fica em outra origem.
          headers: { 'access-control-allow-origin': '*' },
          json: { players },
        }),
  );
}

/** A consulta `/players` recusada com este código: 429 é excesso de consultas; outro, servidor com erro. */
export async function refusePlayers(page: Page, status: number) {
  await page.route('**/players', (route) =>
    route.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, json: {} }),
  );
}
