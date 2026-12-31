import { type Browser, expect, type Page, test } from '@playwright/test';

type Country = { code: string; name: string };
type Question = { type: string; answer: Country; options?: Country[]; flags?: Country[] };
type View = {
  phase: string;
  outcome?: string;
  you: { index: number; points: number; current: { question: Question; answer: unknown } | null };
};

/** Um jogador: a página e a última visão da partida que ela recebeu da API. */
type Player = { page: Page; view: () => View | undefined };

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { level: 1, name });

async function open(browser: Browser): Promise<Player> {
  const context = await browser.newContext();
  const page = await context.newPage();
  let view: View | undefined;
  page.on('websocket', (ws) => {
    // O Next também abre um, para recarregar em desenvolvimento.
    if (!ws.url().includes('/matches/')) return;
    ws.on('framereceived', ({ payload }) => {
      const text = String(payload);
      if (text === 'pong') return;
      const message = JSON.parse(text) as { type: string; view?: View };
      if (message.type === 'state') view = message.view;
    });
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Jogar online Bandeiras do mundo' }).click();
  return { page, view: () => view };
}

/** Duas pessoas que se encontram pela fila, já na primeira pergunta. */
async function newPair(browser: Browser): Promise<[Player, Player]> {
  const first = await open(browser);
  await expect(heading(first.page, 'Procurando adversário')).toBeVisible();
  await expect(first.page.getByRole('timer', { name: 'Tempo de espera' })).toBeVisible();
  const second = await open(browser);
  const pair: [Player, Player] = [first, second];
  for (const { page } of pair)
    await expect(page.getByRole('progressbar', { name: 'Seu progresso' })).toBeVisible();
  expect(first.view()?.you.current?.question).toEqual(second.view()?.you.current?.question);
  return pair;
}

const current = (player: Player) => player.view()?.you.current;

/** Responde certo, pela tela, à pergunta atual e continua. */
async function answer(player: Player) {
  const { page, view } = player;
  const question = current(player)?.question;
  const index = view()?.you.index ?? -1;
  if (!question) throw new Error('sem pergunta');
  if (question.type === 'type-name') {
    await page.getByRole('textbox').fill(question.answer.name);
    await page.getByRole('button', { name: 'Verificar' }).click();
  } else if (question.type === 'match-pairs') {
    const flags = page.getByRole('group', { name: 'Bandeiras' }).getByRole('button');
    const names = page.getByRole('group', { name: 'Países' });
    for (const [i, { name }] of (question.flags ?? []).entries()) {
      await flags.nth(i).click();
      await names.getByRole('button', { name, exact: true }).click();
    }
  } else {
    const position = question.options?.findIndex((o) => o.code === question.answer.code) ?? 0;
    await page.keyboard.press(String(position + 1));
  }
  await expect(page.getByText('Mandou bem!')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect
    .poll(() => (view()?.phase === 'playing' ? (current(player) ? view()?.you.index : -1) : -1))
    .not.toBe(index);
}

/** Uma joga do começo ao fim, com uma recarga no meio; a outra termina depois. */
async function completeMatch([a, b]: [Player, Player]) {
  for (let i = 0; i < 4; i++) await answer(a);
  await expect(b.page.getByText('Adversário na pergunta 5 de 10')).toBeAttached();
  await a.page.reload();
  await expect(a.page.getByText('Você: 5 de 10')).toBeVisible();
  for (let i = 4; i < 10; i++) await answer(a);
  await expect(heading(a.page, 'Você terminou!')).toBeVisible();
  await expect(b.page.getByText('Adversário terminou')).toBeAttached();
  for (let i = 0; i < 10; i++) await answer(b);
  // Quem demorou mais para começar tem menos bônus, com os mesmos acertos.
  await expect(heading(a.page, 'Resultado da partida: Você venceu!')).toBeVisible();
  await expect(heading(b.page, 'Resultado da partida: Você perdeu')).toBeVisible();
  for (const { page } of [a, b])
    await expect(page.getByRole('row', { name: /10 acertos/ })).toHaveCount(2);
}

async function abandonedMatch([a, b]: [Player, Player]) {
  await a.page.getByRole('button', { name: 'Sair da partida' }).click();
  await a.page.getByRole('button', { name: 'Abandonar partida' }).click();
  await expect(a.page).toHaveURL('/');
  await expect(heading(b.page, 'Resultado da partida: Você venceu!')).toBeVisible();
  await expect(b.page.getByText('O adversário abandonou a partida.')).toBeVisible();
}

/** Ninguém termina: a partida acaba sozinha em 2 minutos. */
async function timedOutMatch([a, b]: [Player, Player]) {
  await answer(a);
  await expect(heading(a.page, 'Resultado da partida: Você venceu!')).toBeVisible({
    timeout: 130_000,
  });
  await expect(heading(b.page, 'Resultado da partida: Você perdeu')).toBeVisible();
  await expect(b.page.getByText('O tempo acabou.')).toBeVisible();
}

// Um teste só: a fila é uma para todo mundo, e testes em paralelo formariam duplas entre si. As
// duplas se formam uma de cada vez, e cada partida começa logo: a espera custaria pontos de rapidez.
test('partida completa com recarga, abandono e fim por tempo', async ({ browser }) => {
  const matches = [completeMatch(await newPair(browser))];
  matches.push(abandonedMatch(await newPair(browser)));
  matches.push(timedOutMatch(await newPair(browser)));
  await Promise.all(matches);
});
