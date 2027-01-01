import { expect, type Page, test, type WebSocketRoute } from '@playwright/test';
import { exposeGlobe, globeReady, pickCountry } from './globe';

/**
 * A partida online do mapa com uma API de mentira, sobre o globo de verdade. Com a API de verdade:
 * `npm run e2e:online`.
 */

type Json = Record<string, unknown>;
type Target = { code: string; name: string };

const PERU: Target = { code: 'PE', name: 'Peru' };
const LAOS: Target = { code: 'LA', name: 'Laos' };
const PARAGUAY: Target = { code: 'PY', name: 'Paraguai' };
const TICKET = { matchId: 'c'.repeat(64), credential: 'd'.repeat(32) };
const URL = '/jogos/mapa/online';

const current = (target: Target, extra: Json = {}) => ({
  target,
  attemptsLeft: 3,
  misses: [],
  answer: null,
  points: null,
  ...extra,
});
const playing = ({
  remainingMs = 120_000,
  you = {},
  opponent = {},
}: { remainingMs?: number; you?: Json; opponent?: Json } = {}) => ({
  phase: 'playing',
  remainingMs,
  you: {
    index: 0,
    points: 0,
    results: [],
    current: current(PERU),
    next: null,
    handled: 0,
    ...you,
  },
  opponent: { index: 0, done: false, connected: true, ...opponent },
});
const finished = (extra: Json = {}) => ({
  phase: 'finished',
  reason: 'completed',
  outcome: 'win',
  you: { points: 1_240, correct: 8, mistakes: [LAOS, PARAGUAY] },
  opponent: { points: 980, correct: 7 },
  ...extra,
});

/** API de mentira na fila do mapa; `pair()` forma a dupla quando `pair: false`. */
async function fakeApi(page: Page, { pair = true } = {}) {
  const api = {
    queue: undefined as WebSocketRoute | undefined,
    match: undefined as WebSocketRoute | undefined,
    flagsQueue: false,
    received: [] as Json[],
    view: { phase: 'countdown', remainingMs: 3_000 } as Json,
    show(view: Json) {
      api.view = view;
      api.match?.send(JSON.stringify({ type: 'state', view }));
    },
    pair() {
      api.queue?.send(JSON.stringify({ type: 'matched', ...TICKET }));
    },
    /** Ações de resposta e "Continuar" recebidas, sem o `join`. */
    actions: () => api.received.filter((m) => m.type !== 'join'),
  };
  await page.routeWebSocket(/\/queue\/flags$/, (ws) => {
    api.flagsQueue = true;
    ws.close({ code: 1011 });
  });
  await page.routeWebSocket(/\/queue\/map$/, (ws) => {
    api.queue = ws;
    ws.onMessage((data) => {
      if (data === 'ping') return ws.send('pong');
      ws.send(JSON.stringify({ type: 'searching' }));
      if (pair) api.pair();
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
const confirm = (page: Page) => page.getByRole('button', { name: 'Confirmar' });
const result = (page: Page) => page.getByRole('region', { name: 'Resultado da resposta' });
const colors = (page: Page) =>
  page.evaluate(() =>
    Object.fromEntries(
      (window as unknown as { __globe: { states: Map<string, string> } }).__globe.states,
    ),
  );
/** O three.js marca a janela ao ser importado. */
const threeLoaded = (page: Page) => page.evaluate(() => '__THREE__' in window);

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('abre procurando adversário na fila do mapa, com as regras do mapa, sem baixar o globo', async ({
  page,
}) => {
  const world: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/globe/world.json')) world.push(request.url());
  });
  const api = await fakeApi(page, { pair: false });
  await page.goto(URL);
  await expect(page).toHaveTitle('Países no mapa online — Devorador de países');
  await expect(heading(page, 'Procurando adversário')).toBeVisible();
  await expect(
    page.getByText(
      '10 países soberanos do nível médio, em até 2 minutos, com 3 tentativas por país.',
      { exact: false },
    ),
  ).toBeVisible();
  await expect(page.getByRole('timer', { name: 'Tempo de espera' })).toBeVisible();
  await expect.poll(() => api.queue).toBeDefined();
  expect(api.flagsQueue).toBe(false);

  // Na busca, o globo não é baixado.
  // eslint-disable-next-line playwright/no-wait-for-timeout -- dá tempo para um download indevido começar
  await page.waitForTimeout(1_500);
  expect(world).toEqual([]);
  expect(await threeLoaded(page)).toBe(false);

  // Formada a dupla, começa a baixar na contagem.
  const request = page.waitForRequest(/\/globe\/world\.json$/);
  api.pair();
  await expect(heading(page, 'Adversário encontrado')).toBeVisible();
  await expect(page.getByRole('timer', { name: 'A partida começa em' })).toBeVisible();
  await request;
  await expect.poll(() => threeLoaded(page)).toBe(true);
});

test('"Cancelar" volta ao início', async ({ page }) => {
  await fakeApi(page, { pair: false });
  await page.goto(URL);
  await expect(heading(page, 'Procurando adversário')).toBeVisible();
  await page.getByRole('link', { name: 'Cancelar' }).click();
  await expect(page).toHaveURL('/');
});

test('acha adversário, responde no globo, erra, acerta e vê o resultado com a revisão', async ({
  page,
  hasTouch,
}) => {
  await exposeGlobe(page);
  const api = await fakeApi(page);
  await page.goto(URL);
  await expect(heading(page, 'Adversário encontrado')).toBeVisible();
  await expect(page.getByRole('timer', { name: 'A partida começa em' })).toBeVisible();

  // Pergunta: bandeira e nome sobre o globo, cronômetro e andamento dos dois.
  api.show(playing({ opponent: { index: 2 } }));
  await expect(heading(page, 'Encontre no globo Peru')).toBeVisible();
  await globeReady(page);
  await expect(page.getByRole('img', { name: 'Bandeira: Peru' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Bandeira: Peru' })).toHaveAttribute(
    'src',
    '/flags/pe.svg',
  );
  await expect(page.getByRole('timer', { name: /Tempo restante/ })).toHaveText(/^(2:00|1:5\d)$/);
  await expect(page.getByRole('progressbar', { name: 'Seu progresso' })).toBeAttached();
  await expect(page.getByText('Adversário na pergunta 3 de 10')).toBeAttached();

  // Selecionar e trocar não gasta tentativa nem vai para a API.
  await pickCountry(page, 'BO', hasTouch);
  await expect.poll(() => colors(page)).toEqual({ BO: 'selected' });
  await pickCountry(page, 'CL', hasTouch);
  await expect.poll(() => colors(page)).toEqual({ CL: 'selected' });
  await expect(page.getByText('País selecionado.', { exact: false })).toBeAttached();
  await expect(page.getByText(/Restam|Resta 1/)).toHaveCount(0);
  expect(api.actions()).toEqual([]);

  // Confirmar um país errado: marca, as tentativas diminuem e o certo não aparece.
  await confirm(page).click();
  await expect(page.getByText('Você escolheu: Chile. Restam 2 tentativas.')).toBeVisible();
  await expect
    .poll(() => api.actions())
    .toEqual([
      {
        type: 'answer',
        question: 0,
        id: expect.any(Number),
        action: { type: 'guess', code: 'CL' },
      },
    ]);
  api.show(
    playing({
      you: { current: current(PERU, { misses: ['CL'], attemptsLeft: 2 }), handled: 1 },
      opponent: { index: 2 },
    }),
  );
  await expect(page.getByText('Você escolheu: Chile. Restam 2 tentativas.')).toBeVisible();
  await expect.poll(() => colors(page)).toEqual({ CL: 'wrong' });
  await expect(result(page)).toHaveCount(0);

  // Confirmar o certo: correção na hora, os pontos quando a API responde.
  await pickCountry(page, 'PE', hasTouch);
  await confirm(page).click();
  await expect(result(page)).toContainText('Mandou bem!');
  await expect(result(page)).toContainText('Você encontrou: Peru.');
  await expect
    .poll(() => api.actions().at(-1))
    .toEqual({
      type: 'answer',
      question: 0,
      id: expect.any(Number),
      action: { type: 'guess', code: 'PE' },
    });
  api.show(
    playing({
      you: {
        points: 150,
        results: [true],
        current: current(PERU, {
          misses: ['CL'],
          attemptsLeft: 2,
          answer: { correct: true, gaveUp: false, misses: ['CL'] },
          points: 150,
        }),
        next: LAOS,
        handled: 2,
      },
      opponent: { index: 3 },
    }),
  );
  await expect(result(page)).toContainText('Você encontrou: Peru. +150 pontos');
  await expect(page.getByText('Adversário na pergunta 4 de 10')).toBeAttached();

  // "Continuar" leva à próxima pergunta sem esperar a API.
  await result(page).getByRole('button', { name: 'Continuar' }).click();
  await expect(heading(page, 'Encontre no globo Laos')).toBeVisible();
  await expect(page.getByText('Você: 2 de 10')).toBeAttached();
  await expect
    .poll(() => api.actions().at(-1))
    .toEqual({ type: 'continue', question: 0, id: expect.any(Number) });

  // "Não sei": acaba em erro e mostra o país certo.
  await page.getByRole('button', { name: 'Não sei' }).click();
  await expect(result(page)).toContainText('Não foi dessa vez');
  await expect(result(page)).toContainText('O certo é: Laos.');
  await expect
    .poll(() => api.actions().at(-1))
    .toEqual({ type: 'answer', question: 1, id: expect.any(Number), action: { type: 'give-up' } });

  // Fim: resultado com os países errados, com bandeira e nome.
  api.show(finished());
  await expect(heading(page, 'Resultado da partida: Você venceu!')).toBeFocused();
  await expect(page.getByRole('row', { name: 'Você 1.240 pontos 8 acertos' })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Adversário 980 pontos 7 acertos' })).toBeVisible();
  for (const { code, name } of [LAOS, PARAGUAY]) {
    const item = page.getByRole('listitem').filter({ hasText: name });
    await expect(item).toBeVisible();
    await expect(item.locator(`img[src="/flags/${code.toLowerCase()}.svg"]`)).toBeAttached();
  }
  await expect(page.getByRole('button', { name: 'Procurar outra partida' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page).toHaveURL('/');
});

test('o terceiro erro acaba a pergunta e mostra o país certo', async ({ page, hasTouch }) => {
  await exposeGlobe(page);
  const api = await fakeApi(page);
  api.view = playing({
    you: { current: current(PERU, { misses: ['BO', 'CL'], attemptsLeft: 1 }), handled: 2 },
  });
  await page.goto(URL);
  await globeReady(page);
  await expect(page.getByText('Você escolheu:', { exact: false })).toBeVisible();
  await pickCountry(page, 'EC', hasTouch);
  await confirm(page).click();
  await expect(result(page)).toContainText('Não foi dessa vez');
  await expect(result(page)).toContainText('O certo é: Peru.');
  await expect
    .poll(() => colors(page))
    .toEqual({ BO: 'wrong', CL: 'wrong', EC: 'wrong', PE: 'correct' });
  await expect(result(page).getByRole('button', { name: 'Continuar' })).toBeVisible();
});

test('cabe em 320 px sem rolagem horizontal', async ({ page }) => {
  await exposeGlobe(page);
  const api = await fakeApi(page, { pair: false });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(URL);
  const fits = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    for (const timer of await page.getByRole('timer').all()) await expect(timer).toBeInViewport();
  };
  /** A pergunta inteira cabe: cronômetro, andamento dos dois, bandeira, nome e barra de resposta. */
  const questionFits = async () => {
    await expect(heading(page, 'Encontre no globo Peru')).toBeInViewport();
    await expect(page.getByRole('img', { name: 'Bandeira: Peru' })).toBeInViewport();
    await expect(page.getByRole('progressbar', { name: 'Seu progresso' })).toBeInViewport();
    await expect(page.getByText('Adversário:')).toBeInViewport();
    await fits();
  };

  await expect(heading(page, 'Procurando adversário')).toBeVisible();
  await fits();

  await expect.poll(() => api.queue).toBeDefined();
  api.pair();
  await expect(heading(page, 'Adversário encontrado')).toBeVisible();
  await fits();

  api.show(playing({ opponent: { index: 9, connected: false } }));
  await globeReady(page);
  for (const name of ['Confirmar', 'Não sei'])
    await expect(page.getByRole('button', { name })).toBeInViewport();
  await questionFits();

  api.show(
    playing({
      you: {
        current: current(PERU, {
          misses: ['BO'],
          attemptsLeft: 2,
          answer: { correct: true, gaveUp: false, misses: ['BO'] },
          points: 150,
        }),
        results: [true],
        points: 150,
      },
    }),
  );
  await expect(result(page).getByRole('button', { name: 'Continuar' })).toBeInViewport();
  await questionFits();

  api.show(playing({ you: { index: 9, current: null }, opponent: { index: 9 } }));
  await expect(heading(page, 'Você terminou!')).toBeVisible();
  await fits();

  api.show(finished({ reason: 'time' }));
  await expect(heading(page, /Você venceu/)).toBeAttached();
  await fits();
});
