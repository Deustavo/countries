import { type Browser, expect, type Page, test } from '@playwright/test';
import { askedCode, exposeGlobe, globeReady, pickCountry } from '../src/globe';

/** Partida de "Países no mapa" contra a API de verdade (`npm run e2e:online`). */

type Target = { code: string; name: string };
type Current = {
  target: Target;
  attemptsLeft: number;
  misses: string[];
  answer: { correct: boolean } | null;
  points: number | null;
};
type View = {
  phase: string;
  you: { index: number; points: number; current: Current | null };
};

/** Um jogador: a página e a última visão da partida que ela recebeu da API. */
type Player = { page: Page; view: () => View | undefined };

const URL = '/jogos/mapa/online';
/** Países grandes, para errar de propósito. */
const WRONG = ['BR', 'RU', 'CA', 'AU', 'CN', 'US', 'IN'];

const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { level: 1, name });
const result = (page: Page) => page.getByRole('region', { name: 'Resultado da resposta' });

async function open(browser: Browser, link = 'Jogar online Países no mapa'): Promise<Player> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await exposeGlobe(page);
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
  await page.getByRole('link', { name: link }).click();
  return { page, view: () => view };
}

const current = (player: Player) => player.view()?.you.current;

/** Duas pessoas que se encontram pela fila do mapa, já no primeiro país, com o globo pronto. */
async function newPair(browser: Browser): Promise<[Player, Player]> {
  const first = await open(browser);
  await expect(first.page).toHaveURL(URL);
  await expect(heading(first.page, 'Procurando adversário')).toBeVisible();
  await expect(first.page.getByRole('timer', { name: 'Tempo de espera' })).toBeVisible();
  const second = await open(browser);
  const pair: [Player, Player] = [first, second];
  for (const { page } of pair) {
    await expect(page.getByRole('progressbar', { name: 'Seu progresso' })).toBeAttached({
      timeout: 15_000,
    });
    await globeReady(page);
  }
  const target = current(first)?.target;
  expect(target).toBeDefined();
  expect(current(second)?.target).toEqual(target);
  for (const { page } of pair) {
    await expect(heading(page, `Encontre no globo ${target?.name}`)).toBeVisible();
    await expect(page.getByRole('img', { name: `Bandeira: ${target?.name}` })).toBeVisible();
  }
  return pair;
}

/** O país perguntado, pela tela, conferido com a visão da API. */
async function asked(player: Player): Promise<Target> {
  const target = current(player)?.target;
  if (!target) throw new Error('sem pergunta');
  await expect(heading(player.page, `Encontre no globo ${target.name}`)).toBeVisible();
  expect(await askedCode(player.page)).toBe(target.code);
  return target;
}

async function guess(player: Player, code: string, touch = false) {
  await pickCountry(player.page, code, touch);
  await player.page.getByRole('button', { name: 'Confirmar' }).click();
}

/** Espera os pontos da API, aciona "Continuar" e espera a próxima pergunta (ou o fim). */
async function next(player: Player) {
  const index = player.view()?.you.index ?? -1;
  await expect.poll(() => current(player)?.points ?? null).not.toBeNull();
  await result(player.page).getByRole('button', { name: 'Continuar' }).click();
  await expect
    .poll(() => {
      const view = player.view();
      if (view?.phase !== 'playing') return 'done';
      return view.you.current ? view.you.index : 'done';
    })
    .not.toBe(index);
}

/** Acerta o país perguntado; com `miss`, erra uma vez antes. */
async function answerRight(player: Player, { miss = false } = {}) {
  const target = await asked(player);
  if (miss) {
    const wrong = WRONG.find((code) => code !== target.code) ?? 'BR';
    await guess(player, wrong);
    await expect(player.page.getByText(/Você escolheu: .+\. Restam 2 tentativas\./)).toBeVisible();
    await expect(result(player.page)).toHaveCount(0);
    await expect.poll(() => current(player)?.misses).toEqual([wrong]);
    expect(current(player)?.attemptsLeft).toBe(2);
  }
  await guess(player, target.code);
  await expect(result(player.page)).toContainText('Mandou bem!');
  await expect(result(player.page)).toContainText(`Você encontrou: ${target.name}.`);
  await expect(result(player.page)).toContainText(/\+\d+ pontos/);
  await next(player);
  return target;
}

/** Erra três vezes o país perguntado. */
async function answerWrong(player: Player) {
  const target = await asked(player);
  const wrong = WRONG.filter((code) => code !== target.code).slice(0, 3);
  for (const code of wrong) await guess(player, code);
  await expect(result(player.page)).toContainText('Não foi dessa vez');
  await expect(result(player.page)).toContainText(`O certo é: ${target.name}.`);
  await next(player);
  return target;
}

/** Desiste com "Não sei". */
async function giveUp(player: Player) {
  const target = await asked(player);
  await player.page.getByRole('button', { name: 'Não sei' }).click();
  await expect(result(player.page)).toContainText(`O certo é: ${target.name}.`);
  await next(player);
  return target;
}

// Os testes deste arquivo rodam um depois do outro: a fila do mapa é uma para todo mundo.
test('partida do mapa entre dois navegadores, do encontro ao resultado', async ({ browser }) => {
  const [a, b] = await newPair(browser);

  // `a` erra uma vez e acerta; `b` erra as três tentativas.
  await answerRight(a, { miss: true });
  const missed = [await answerWrong(b)];
  for (let i = 1; i < 4; i++) await answerRight(a);
  await expect(b.page.getByText('Adversário na pergunta 5 de 10')).toBeAttached();
  await expect(a.page.getByText('Adversário na pergunta 2 de 10')).toBeAttached();

  // `b` desiste do resto e termina primeiro.
  for (let i = 1; i < 10; i++) missed.push(await giveUp(b));
  await expect(heading(b.page, 'Você terminou!')).toBeVisible();
  await expect(a.page.getByText('Adversário terminou')).toBeAttached();

  for (let i = 4; i < 10; i++) await answerRight(a);

  await expect(heading(a.page, 'Resultado da partida: Você venceu!')).toBeVisible();
  await expect(heading(b.page, 'Resultado da partida: Você perdeu')).toBeVisible();
  for (const { page } of [a, b]) {
    await expect(page.getByRole('row', { name: /^Você .* pontos/ })).toBeVisible();
    await expect(page.getByRole('row', { name: /10 acertos/ })).toHaveCount(1);
    await expect(page.getByRole('row', { name: / 0 acertos$/ })).toHaveCount(1);
  }
  await expect(a.page.getByRole('row', { name: /^Você .* 10 acertos$/ })).toBeVisible();
  await expect(b.page.getByRole('row', { name: /^Você 0 pontos 0 acertos$/ })).toBeVisible();

  // A revisão de `b` lista os países que ele errou, com as bandeiras.
  for (const { code, name } of missed) {
    const item = b.page.getByRole('listitem').filter({ hasText: name });
    await expect(item).toBeVisible();
    await expect(item.locator(`img[src="/flags/${code.toLowerCase()}.svg"]`)).toBeAttached();
  }
  await expect(a.page.getByText('Nenhum país para revisar')).toHaveCount(0);
});

test('uma busca de bandeiras e uma do mapa, ao mesmo tempo, não se juntam', async ({ browser }) => {
  const flags = await open(browser, 'Jogar online Bandeiras do mundo');
  const map = await open(browser);
  await expect(flags.page).toHaveURL('/jogos/bandeiras/online');
  await expect(map.page).toHaveURL(URL);
  for (const { page } of [flags, map])
    await expect(page.getByRole('timer', { name: 'Tempo de espera' })).toBeVisible();
  // Tempo de sobra para a API formar a dupla, se fosse formar.
  // eslint-disable-next-line playwright/no-wait-for-timeout -- o que se testa é que nada acontece
  await flags.page.waitForTimeout(5_000);
  for (const { page } of [flags, map]) {
    await expect(heading(page, 'Procurando adversário')).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Seu progresso' })).toHaveCount(0);
  }
  expect(flags.view()).toBeUndefined();
  expect(map.view()).toBeUndefined();
  for (const { page } of [flags, map]) await page.getByRole('link', { name: 'Cancelar' }).click();
});
