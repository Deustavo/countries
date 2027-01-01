import { expect, type Page, test, type WebSocketRoute } from '@playwright/test';
import { mockPlayers } from './match-api';

/** O modo online com uma API de mentira. Com a de verdade: `npm run e2e:online`. */

const country = (code: string, name: string, region: string) => ({
  code,
  name,
  region,
  sovereign: true,
});
const OPTIONS = [
  country('BR', 'Brasil', 'Américas'),
  country('JP', 'Japão', 'Ásia'),
  country('KE', 'Quênia', 'África'),
  country('FR', 'França', 'Europa'),
];
const QUESTION = { type: 'flag-to-name', answer: OPTIONS[1], options: OPTIONS };
const TICKET = { matchId: 'b'.repeat(64), credential: 'a'.repeat(32) };

type Json = Record<string, unknown>;

const current = (extra: Json = {}) => ({
  question: QUESTION,
  pairs: { matched: [], attempts: [], showLastError: false },
  attemptsLeft: 2,
  missed: false,
  misses: [],
  answer: null,
  points: null,
  ...extra,
});
const playing = ({ remainingMs = 120_000, you = {}, opponent = {} } = {}) => ({
  phase: 'playing',
  remainingMs,
  you: { index: 0, points: 0, results: [], current: current(), next: null, handled: 0, ...you },
  opponent: { index: 0, done: false, connected: true, ...opponent },
});
const finished = (extra: Json = {}) => ({
  phase: 'finished',
  reason: 'completed',
  outcome: 'win',
  you: { points: 1_240, correct: 8, mistakes: [OPTIONS[2]] },
  opponent: { points: 980, correct: 7 },
  ...extra,
});

/** API de mentira: `queue` e `match` são as conexões mais recentes. */
async function fakeApi(page: Page, { pair = true } = {}) {
  const api = {
    queue: undefined as WebSocketRoute | undefined,
    match: undefined as WebSocketRoute | undefined,
    received: [] as Json[],
    /** O que a partida responde a cada `join`. */
    view: { phase: 'countdown', remainingMs: 3_000 } as Json,
    show(view: Json) {
      api.view = view;
      api.match?.send(JSON.stringify({ type: 'state', view }));
    },
  };
  await page.routeWebSocket(/\/queue\/flags$/, (ws) => {
    api.queue = ws;
    ws.onMessage((data) => {
      if (data === 'ping') return ws.send('pong');
      ws.send(JSON.stringify({ type: 'searching' }));
      if (pair) ws.send(JSON.stringify({ type: 'matched', ...TICKET }));
    });
  });
  await page.routeWebSocket(/\/matches\//, (ws) => {
    api.match = ws;
    ws.onMessage((data) => {
      if (data === 'ping') return ws.send('pong');
      const message = JSON.parse(String(data)) as Json;
      api.received.push(message);
      if (message.type === 'join') ws.send(JSON.stringify({ type: 'state', view: api.view }));
    });
  });
  return api;
}

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { level: 1, name });
const url = '/jogos/bandeiras/online';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('"Jogar online" abre procurando adversário, e "Cancelar" volta ao início', async ({
  page,
}) => {
  await fakeApi(page, { pair: false });
  await mockPlayers(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Jogar online Bandeiras do mundo' }).click();
  await expect(page).toHaveURL(url);
  await expect(page).toHaveTitle('Bandeiras do mundo online — Devorador de países');
  await expect(heading(page, 'Procurando adversário')).toBeVisible();
  await page.getByRole('link', { name: 'Cancelar' }).click();
  await expect(page).toHaveURL('/');
});

test('acha adversário, joga pelo teclado e vê o resultado', async ({ page }) => {
  const api = await fakeApi(page);
  await page.goto(url);
  await expect(heading(page, 'Adversário encontrado')).toBeVisible();
  await expect(page.getByRole('timer', { name: 'A partida começa em' })).toBeVisible();

  api.show(playing({ opponent: { index: 2 } }));
  await expect(heading(page, 'Qual é o país desta bandeira?')).toBeFocused();
  await expect(page.getByRole('timer', { name: /Tempo restante/ })).toHaveText(/^(2:00|1:5\d)$/);
  await expect(page.getByText('Adversário na pergunta 3 de 10')).toBeAttached();

  // A API de mentira ainda não respondeu: a correção é da própria tela.
  await page.keyboard.press('2');
  await expect(page.getByText('Mandou bem!')).toBeVisible();
  await expect
    .poll(() => api.received.at(-1))
    .toEqual({ type: 'answer', question: 0, id: 1, action: { type: 'select', code: 'JP' } });
  const answer = {
    question: QUESTION,
    correct: true,
    response: { selectedCode: 'JP' },
    review: [],
  };
  api.show(
    playing({
      you: {
        points: 180,
        results: [true],
        current: current({ answer, points: 180 }),
        next: { ...QUESTION, answer: OPTIONS[0] },
        handled: 1,
      },
      opponent: { index: 3 },
    }),
  );
  await expect(page.getByText('+180 pontos')).toBeVisible();
  await expect(page.getByText('Adversário na pergunta 4 de 10')).toBeAttached();
  await page.keyboard.press('Enter');
  await expect.poll(() => api.received.at(-1)).toEqual({ type: 'continue', question: 0, id: 2 });
  await expect(page.getByText('Você: 2 de 10')).toBeVisible();
  await expect(page.getByText('Mandou bem!')).toHaveCount(0);

  api.show(finished());
  await expect(heading(page, 'Resultado da partida: Você venceu!')).toBeFocused();
  await expect(page.getByRole('row', { name: 'Você 1.240 pontos 8 acertos' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page).toHaveURL('/');
});

test('recarregar volta à partida, sem passar pela fila', async ({ page }) => {
  const api = await fakeApi(page);
  api.view = playing({ you: { index: 3 }, remainingMs: 60_000 });
  await page.goto(url);
  await expect(heading(page, 'Qual é o país desta bandeira?')).toBeVisible();
  api.queue = undefined;
  await page.reload();
  await expect(page.getByText('Você: 4 de 10')).toBeVisible();
  expect(api.queue).toBeUndefined();
  expect(api.received).toEqual([
    { type: 'join', version: 1, credential: TICKET.credential },
    { type: 'join', version: 1, credential: TICKET.credential },
  ]);
});

test('uma queda avisa e volta sozinha', async ({ page }) => {
  const api = await fakeApi(page);
  api.view = playing();
  await page.goto(url);
  await expect(heading(page, 'Qual é o país desta bandeira?')).toBeVisible();
  const first = api.match;
  await first?.close({ code: 1001 });
  await expect(page.getByText('Reconectando…')).toBeVisible();
  await expect(page.getByText('Reconectando…')).toHaveCount(0);
  expect(api.match).not.toBe(first);
});

test('abandonar pede confirmação e avisa a API', async ({ page }) => {
  const api = await fakeApi(page);
  api.view = playing();
  await page.goto(url);
  await page.getByRole('button', { name: 'Sair da partida' }).click();
  await page.getByRole('button', { name: 'Abandonar partida' }).click();
  await expect(page).toHaveURL('/');
  expect(api.received.at(-1)).toEqual({ type: 'leave' });
});

test('o tempo esgotado encerra a partida', async ({ page }) => {
  const api = await fakeApi(page);
  api.view = playing({ remainingMs: 2_000 });
  await page.goto(url);
  await expect(page.getByRole('timer', { name: 'Tempo restante: 0 segundos' })).toBeVisible();
  api.show(finished({ reason: 'time', outcome: 'lose' }));
  await expect(page.getByText('O tempo acabou.')).toBeVisible();
});

test('com a API fora do ar, avisa e leva ao jogo sozinho', async ({ page }) => {
  test.setTimeout(40_000);
  await page.routeWebSocket(/\/queue\/flags$/, (ws) => ws.close({ code: 1011 }));
  await page.goto(url);
  await expect(heading(page, 'Modo online indisponível')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await page.getByRole('link', { name: 'Jogar sozinho' }).click();
  await expect(page).toHaveURL('/jogos/bandeiras');
  await expect(page.getByText('1 de 10')).toBeVisible();
});

for (const theme of ['dark', 'light']) {
  test(`cabe em telas estreitas e largas, no tema ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('countries:theme', t), theme);
    const api = await fakeApi(page);
    await page.goto(url);
    const views: [Json, string | RegExp][] = [
      [{ phase: 'countdown', remainingMs: 3_000 }, 'Adversário encontrado'],
      [playing({ opponent: { index: 9, connected: false } }), 'Qual é o país desta bandeira?'],
      [playing({ you: { index: 9, current: null }, opponent: { index: 9 } }), 'Você terminou!'],
      [finished({ reason: 'abandoned' }), /Você venceu/],
    ];
    for (const [view, title] of views) {
      api.show(view);
      await expect(heading(page, title)).toBeAttached();
      for (const width of [320, 412, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
        for (const timer of await page.getByRole('timer').all())
          await expect(timer).toBeInViewport();
      }
    }
  });
}
