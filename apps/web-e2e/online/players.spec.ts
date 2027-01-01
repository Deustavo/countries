import { type Browser, expect, type Page, test } from '@playwright/test';

/** Os jogadores online da página inicial, contados pela API de verdade (`npm run e2e:online`). */

type Game = 'flags' | 'map';
type Players = Record<Game, number>;

const TITLES: Record<Game, string> = { flags: 'Bandeiras do mundo', map: 'Países no mapa' };
const PATHS: Record<Game, string> = {
  flags: '/jogos/bandeiras/online',
  map: '/jogos/mapa/online',
};

const onlineLink = (page: Page, game: Game) =>
  page.getByRole('link', { name: `Jogar online ${TITLES[game]}` });
const label = (count: number) => `${count} ${count === 1 ? 'jogador' : 'jogadores'} online`;

// A API aceita 20 consultas por minuto de cada endereço, e recusada a página não muda: as novas
// tentativas são espaçadas e cabem no limite, mesmo com o que os outros testes já gastaram.
const RETRY = { intervals: [5_000], timeout: 75_000 };

/** Abre a página inicial e espera os números. */
async function openHome(page: Page): Promise<Players> {
  await page.clock.install();
  await expect(async () => {
    await page.goto('/');
    for (const game of ['flags', 'map'] as const)
      await expect(onlineLink(page, game)).toHaveText(/\d jogador(es)? online$/, {
        timeout: 3_000,
      });
  }).toPass(RETRY);
  const count = async (game: Game) =>
    Number((await onlineLink(page, game).innerText()).replace(/\D/g, ''));
  return { flags: await count('flags'), map: await count('map') };
}

/** Adianta o relógio da página até a próxima consulta, que tem de trazer estes números. */
async function expectPlayers(page: Page, players: Players) {
  await expect(async () => {
    await page.clock.fastForward(60_000);
    for (const game of ['flags', 'map'] as const)
      await expect(onlineLink(page, game)).toHaveAccessibleDescription(label(players[game]), {
        timeout: 3_000,
      });
  }).toPass(RETRY);
}

/** Outra pessoa entra na fila. Vai direto à página do jogo, sem gastar consultas. */
async function search(browser: Browser, game: Game): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  // A tela de espera aparece antes de a conexão se abrir: quem diz que a pessoa entrou é a API.
  let searching = false;
  page.on('websocket', (ws) => {
    if (!new URL(ws.url()).pathname.startsWith('/queue')) return;
    ws.on('framereceived', ({ payload }) => {
      if (String(payload).includes('"searching"')) searching = true;
    });
  });
  await page.goto(PATHS[game]);
  await expect.poll(() => searching).toBe(true);
  await expect(page.getByRole('timer', { name: 'Tempo de espera' })).toBeVisible();
  return page;
}

async function cancel(page: Page) {
  await page.getByRole('link', { name: 'Cancelar' }).click();
  await expect(page).toHaveURL('/');
  await page.context().close();
}

test('a página inicial conta quem entra na fila de cada jogo e deixa de contar quem cancela', async ({
  browser,
  page,
}) => {
  const before = await openHome(page);

  const flags = await search(browser, 'flags');
  await expectPlayers(page, { flags: before.flags + 1, map: before.map });

  const map = await search(browser, 'map');
  await expectPlayers(page, { flags: before.flags + 1, map: before.map + 1 });

  await cancel(flags);
  await expectPlayers(page, { flags: before.flags, map: before.map + 1 });

  await cancel(map);
  await expectPlayers(page, before);
});
