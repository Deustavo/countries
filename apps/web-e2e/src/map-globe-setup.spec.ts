import { expect, type Page, test } from '@playwright/test';
import { askedCode, globeReady, MAP_STORAGE_KEY, openGlobe, storeMapConfig } from './globe';
import { homeOpened } from './home-screen';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const question = (page: Page) => page.getByText('Encontre no globo');
const start = (page: Page) => page.getByRole('button', { name: 'Começar' });
const option = (page: Page, name: string) => page.locator('label').filter({ hasText: name });
const play = (page: Page, game: string) =>
  page.getByRole('link', { name: new RegExp(`^Jogar (sozinho )?${game}$`) });

test('"Jogar" no cartão começa direto uma rodada do nível fácil', async ({ page }) => {
  await page.goto('/');
  await play(page, 'Países no mapa').click();
  await expect(page).toHaveURL(/\/jogos\/mapa$/);
  await expect(page).toHaveTitle('Países no mapa — Devorador de países');
  await expect(question(page)).toBeVisible();
  await expect(page.getByText('1 de 10')).toBeVisible();
  await globeReady(page);
});

test('configurar e começar: o endereço muda, e a escolha vale ao recarregar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Configurar Países no mapa' }).click();
  await expect(page).toHaveURL(/\/jogos\/mapa\/configurar$/);
  await expect(page).toHaveTitle('Configurar Países no mapa — Devorador de países');
  await expect(page.getByRole('radio', { name: 'Fácil' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Bandeira e nome' })).toBeChecked();

  await option(page, 'Só o nome').click();
  await expect(page.getByRole('radio', { name: 'Customizado' })).toBeChecked();
  await page.getByRole('group', { name: 'Tamanho da rodada' }).locator('label').first().click();
  await start(page).click();
  await expect(page).toHaveURL(/\/jogos\/mapa$/);
  await expect(page).toHaveTitle('Países no mapa — Devorador de países');
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(page.getByText('1 de 5')).toBeVisible();
    await expect(question(page)).toBeVisible();
    await expect(page.getByRole('img', { name: /^Bandeira/ })).toHaveCount(0);
  }
});

test('sair da configuração sem começar não muda o que está salvo', async ({ page }) => {
  await page.goto('/jogos/mapa/configurar');
  await option(page, 'Difícil').click();
  await page.getByRole('link', { name: 'Sair do jogo' }).click();
  await expect(play(page, 'Países no mapa')).toHaveAccessibleDescription('Dificuldade: Fácil');
  expect(await page.evaluate((key) => localStorage.getItem(key), MAP_STORAGE_KEY)).toBeNull();
});

test('"Mudar configuração", no resultado, volta à configuração preenchida', async ({ page }) => {
  await openGlobe(page, { size: 'endless', maxAttempts: 2 });
  await page.getByRole('button', { name: 'Não sei' }).click();
  await page.getByRole('button', { name: 'Encerrar' }).click();
  await expect(page.getByText('0 de 1 acertos')).toBeVisible();
  const entries = await page.evaluate(() => history.length);
  await page.getByRole('button', { name: 'Mudar configuração' }).click();
  await expect(page).toHaveURL(/\/jogos\/mapa\/configurar$/);
  await expect(page).toHaveTitle('Configurar Países no mapa — Devorador de países');
  await expect(page.getByText('237 países selecionados')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Infinita', exact: true })).toBeChecked();
  expect(await page.evaluate(() => history.length)).toBe(entries);
});

test('só um continente: todas as perguntas são dele', async ({ page }) => {
  await openGlobe(page, { regions: ['Oceania'], sovereignOnly: true, size: 'endless' });
  const oceania = 'AU FJ FM KI MH NR NZ PG PW SB TO TV VU WS'.split(' ');
  for (let i = 0; i < 8; i++) {
    expect(oceania).toContain(await askedCode(page));
    await page.getByRole('button', { name: 'Não sei' }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();
  }
});

test('com países de menos, abre a configuração, com o motivo', async ({ page }) => {
  await storeMapConfig(page, { regions: ['Antártida'] });
  await page.goto('/jogos/mapa');
  await expect(page.getByText('Selecione pelo menos 4 países para começar')).toBeVisible();
  await expect(start(page)).toHaveAttribute('aria-disabled', 'true');
});

test('as dificuldades dos dois jogos são independentes', async ({ page }) => {
  await page.goto('/jogos/mapa/configurar');
  await option(page, 'Difícil').click();
  await start(page).click();
  await expect(question(page)).toBeVisible();
  await page.goto('/');
  await expect(play(page, 'Países no mapa')).toHaveAccessibleDescription('Dificuldade: Difícil');
  await expect(play(page, 'Bandeiras do mundo')).toHaveAccessibleDescription('Dificuldade: Fácil');

  await page.goto('/jogos/bandeiras/configurar');
  await option(page, 'Médio').click();
  await start(page).click();
  await expect(page.getByText('1 de 10')).toBeVisible();
  await page.goto('/');
  await expect(play(page, 'Países no mapa')).toHaveAccessibleDescription('Dificuldade: Difícil');
  await expect(play(page, 'Bandeiras do mundo')).toHaveAccessibleDescription('Dificuldade: Médio');
});

test('com o armazenamento bloqueado, a escolha vale para a rodada', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('bloqueado', 'SecurityError');
      },
    });
  });
  await page.goto('/jogos/mapa/configurar');
  await option(page, 'Só a bandeira').click();
  await start(page).click();
  await expect(page.getByRole('img', { name: 'Bandeira a identificar' })).toBeVisible();
});

test('a página inicial não baixa o three.js, o mapa do globo nem o catálogo', async ({ page }) => {
  const heavy: string[] = [];
  const checks: Promise<void>[] = [];
  let lastResponse = Date.now();
  page.on('response', (response) => {
    lastResponse = Date.now();
    const { pathname } = new URL(response.url());
    if (pathname.endsWith('/globe/world.json')) heavy.push(pathname);
    if (response.request().resourceType() === 'image' || response.status() >= 300) return;
    checks.push(
      response.text().then(
        (body) => {
          if (body.includes('WebGLRenderer')) heavy.push(`three.js em ${pathname}`);
          // País que só aparece no catálogo.
          if (body.includes('Quirguistão')) heavy.push(`catálogo em ${pathname}`);
        },
        () => undefined,
      ),
    );
  });
  await page.goto('/');
  await homeOpened(page);
  // Inclui o que o Next adianta das páginas dos jogos: espera 1 s sem nenhum pedido.
  await expect.poll(() => Date.now() - lastResponse).toBeGreaterThan(1000);
  await Promise.all(checks);
  expect(heavy).toEqual([]);
});
