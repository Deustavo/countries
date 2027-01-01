import { expect, type Locator, type Page, test } from '@playwright/test';
import { storeGameConfig } from './game-config';
import { mockPlayers, refusePlayers } from './match-api';

async function box(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('elemento não visível');
  return rect;
}

test.describe('página inicial', () => {
  // As medidas são da página parada; a subida e a descida estão em home-transition.spec.ts.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test.beforeEach(({ page }) => mockPlayers(page));

  test('lista o jogo "Bandeiras do mundo" com os dois modos e sem descrição', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page).toHaveTitle('Devorador de países');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Devorador de países');

    const card = page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: 'Bandeiras do mundo' }) });
    await expect(card).toBeVisible();
    await expect(card.getByRole('paragraph')).toHaveCount(0);
    await expect(card.getByRole('link')).toContainText(['Jogar sozinho', '', 'Jogar online']);
  });

  test('o site tem ícone próprio', async ({ page }) => {
    await page.goto('/');
    const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
    await expect(icons).toHaveCount(3);
    for (const icon of await icons.all()) {
      const response = await page.request.get((await icon.getAttribute('href')) ?? '');
      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toMatch(/^image\//);
    }
  });

  test('"Países no mapa" vem depois, com os dois modos, a engrenagem e o mapa-múndi', async ({
    page,
  }) => {
    await page.goto('/');
    const cards = page.getByRole('article');
    await expect(cards.getByRole('heading')).toHaveText(['Bandeiras do mundo', 'Países no mapa']);
    await expect(page.getByText('Em breve')).toHaveCount(0);

    const card = cards.last();
    await expect(card.getByRole('paragraph')).toHaveCount(0);
    await expect(card.getByRole('link')).toContainText(['Jogar sozinho', '', 'Jogar online']);
    await expect(card.getByRole('link', { name: 'Jogar sozinho Países no mapa' })).toBeVisible();
    await expect(card.getByRole('link', { name: 'Configurar Países no mapa' })).toBeVisible();
    await expect(card.getByRole('link', { name: 'Jogar online Países no mapa' })).toBeVisible();
    await expect(card.getByRole('img')).toHaveCount(0);

    const map = card.locator('img');
    for (const width of [1280, 412, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const [cardBox, mapBox] = [await box(card), await box(map)];
      expect(mapBox.x).toBeGreaterThan(cardBox.x);
      expect(mapBox.x + mapBox.width).toBeLessThan(cardBox.x + cardBox.width);
      // Com a segunda linha de botões ("Jogar online"), a ilustração encolhe como a das bandeiras.
      expect(mapBox.width).toBeGreaterThan(cardBox.width * 0.33);
      // Inteiro: a proporção é a do arquivo.
      const natural = await map.evaluate(
        (el: HTMLImageElement) => el.naturalWidth / el.naturalHeight,
      );
      expect(mapBox.width / mapBox.height).toBeCloseTo(natural, 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  });

  test('"Jogar" abre direto a primeira pergunta de uma rodada', async ({ page }) => {
    await storeGameConfig(page);
    await page.goto('/');
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(page).toHaveTitle('Bandeiras do mundo — Devorador de países');
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
    await expect(
      page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button'),
    ).toHaveCount(4);
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '10');
    await expect(page.getByRole('button', { name: 'Começar' })).toHaveCount(0);
  });

  test('na primeira visita, "Jogar" começa uma rodada com a configuração padrão', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page.getByText('1 de 10')).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '10');
    await expect(page.getByRole('button', { name: 'Começar' })).toHaveCount(0);
  });

  test('na primeira visita, a dificuldade dentro do botão "Jogar" é "Fácil"', async ({ page }) => {
    await page.goto('/');
    const play = page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });
    await expect(play).toHaveAccessibleDescription('Dificuldade: Fácil');

    const caption = play.getByText('Fácil');
    const [playBox, captionBox] = [await box(play), await box(caption)];
    expect(captionBox.x + captionBox.width / 2).toBeCloseTo(playBox.x + playBox.width / 2, 0);
    const fontSize = (locator: Locator) =>
      locator.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await fontSize(caption)).toBeLessThan(await fontSize(play));
  });

  test('o botão não muda de tamanho quando a dificuldade aparece, nem com a maior', async ({
    browser,
    page,
  }) => {
    await storeGameConfig(page);
    await page.goto('/');
    await expect(page.getByText('Customizado')).toBeVisible();
    const loaded = await box(page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }));

    const context = await browser.newContext({
      javaScriptEnabled: false,
      reducedMotion: 'reduce',
      viewport: page.viewportSize(),
    });
    const still = await context.newPage();
    await still.goto('/');
    expect(
      await box(still.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' })),
    ).toEqual(loaded);
    await context.close();
  });

  test('com o armazenamento bloqueado, a dificuldade é "Fácil"', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('bloqueado', 'SecurityError');
        },
      });
    });
    await page.goto('/');
    // Um "Fácil" em cada cartão.
    await expect(page.getByRole('article').getByText('Fácil')).toHaveCount(2);
  });

  test('a engrenagem abre a configuração da rodada', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Configurar Bandeiras do mundo' }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras\/configurar$/);
    await expect(page).toHaveTitle('Configurar Bandeiras do mundo — Devorador de países');
    await expect(page.getByRole('heading', { name: 'Configure sua rodada' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Começar' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Opções de resposta' })).toHaveCount(0);
  });

  test('não baixa o modo online antes do clique', async ({ page }) => {
    const isOnline = (body: string) => body.includes('Procurando adversário');
    const found: string[] = [];
    const checks: Promise<void>[] = [];
    let lastResponse = Date.now();
    page.on('response', (response) => {
      lastResponse = Date.now();
      if (response.request().resourceType() === 'image' || response.status() >= 300) return;
      checks.push(
        response.text().then(
          (body) => {
            if (isOnline(body)) found.push(new URL(response.url()).pathname);
          },
          () => undefined,
        ),
      );
    });
    await page.goto('/');
    // Inclui o que o Next adianta dos links: espera 1 s sem nenhum pedido.
    await expect.poll(() => Date.now() - lastResponse).toBeGreaterThan(1000);
    await Promise.all(checks);
    expect(found).toEqual([]);

    // O mesmo texto aparece depois do clique: a busca acima procurava a coisa certa.
    await page.getByRole('link', { name: 'Jogar online Bandeiras do mundo' }).click();
    await expect.poll(() => found.length).toBeGreaterThan(0);
  });

  test('"Jogar online" fica abaixo, na largura toda, nos dois jogos', async ({ page }) => {
    await page.goto('/');
    const online = page.getByRole('link', { name: /^Jogar online/ });
    await expect(online).toHaveCount(2);

    for (const [title, href, players] of [
      ['Bandeiras do mundo', '/jogos/bandeiras/online', '12 jogadores online'],
      ['Países no mapa', '/jogos/mapa/online', '1 jogador online'],
    ] as const) {
      const card = page
        .getByRole('article')
        .filter({ has: page.getByRole('heading', { name: title }) });
      const link = card.getByRole('link', { name: /^Jogar online/ });
      await expect(link).toHaveAccessibleName(`Jogar online ${title}`);
      await expect(link).toHaveAccessibleDescription(players);
      await expect(link).toHaveAttribute('href', href);

      for (const width of [1280, 768, 412, 320]) {
        await page.setViewportSize({ width, height: 800 });
        const cardBox = await box(card);
        const soloBox = await box(card.getByRole('link', { name: `Jogar sozinho ${title}` }));
        const gearBox = await box(card.getByRole('link', { name: `Configurar ${title}` }));
        const onlineBox = await box(link);
        expect(onlineBox.y).toBeGreaterThan(soloBox.y + soloBox.height);
        expect(onlineBox.x).toBeCloseTo(soloBox.x, 0);
        expect(onlineBox.x + onlineBox.width).toBeCloseTo(gearBox.x + gearBox.width, 0);
        expect(onlineBox.y + onlineBox.height).toBeLessThan(cardBox.y + cardBox.height);
        // A ilustração (bandeiras ou mapa) fica inteira, acima do título.
        const images = card.locator('img');
        const [first, last] = [await box(images.first()), await box(images.last())];
        expect(first.y).toBeGreaterThan(cardBox.y);
        expect(first.x).toBeGreaterThan(cardBox.x);
        expect(last.x + last.width).toBeLessThan(cardBox.x + cardBox.width);
        const heading = await box(card.getByRole('heading'));
        expect(last.y + last.height).toBeLessThanOrEqual(heading.y);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
      }
    }
  });

  for (const [title, url] of [
    ['Bandeiras do mundo', /\/jogos\/bandeiras\/online$/],
    ['Países no mapa', /\/jogos\/mapa\/online$/],
  ] as const) {
    test(`"Jogar online" de "${title}" abre procurando adversário`, async ({ page }) => {
      // Fila de mentira, que nunca forma a dupla: o teste não depende da API.
      await page.routeWebSocket(/\/queue(\/\w+)?$/, (ws) => {
        ws.onMessage((data) => {
          if (data === 'ping') return ws.send('pong');
          ws.send(JSON.stringify({ type: 'searching' }));
        });
      });
      await page.goto('/');
      await page.getByRole('link', { name: `Jogar online ${title}` }).click();
      await expect(page).toHaveURL(url);
      await expect(page).toHaveTitle(`${title} online — Devorador de países`);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Procurando adversário' }),
      ).toBeVisible();
    });
  }

  test('"Jogar" e a engrenagem ficam lado a lado, com a mesma altura', async ({ page }) => {
    await page.goto('/');
    const play = page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });
    const settings = page.getByRole('link', { name: 'Configurar Bandeiras do mundo' });
    await expect(settings).toHaveText('');

    const playBox = await box(play);
    const settingsBox = await box(settings);
    expect(settingsBox.y).toBeCloseTo(playBox.y, 1);
    expect(settingsBox.height).toBeCloseTo(playBox.height, 1);
    expect(settingsBox.width).toBeCloseTo(settingsBox.height, 1);
    expect(settingsBox.x).toBeGreaterThan(playBox.x + playBox.width);
  });

  test('o brasão e as bandeiras aparecem, mas ficam fora da árvore de acessibilidade', async ({
    page,
  }) => {
    await page.goto('/');
    const card = page.getByRole('article').first();
    const illustration = card.locator(':scope > [aria-hidden="true"]');
    await expect(illustration.locator('svg')).toBeVisible();

    const flags = illustration.locator('img');
    await expect(flags).toHaveCount(4);
    for (const flag of await flags.all()) await expect(flag).toBeVisible();

    await expect(card.getByRole('img')).toHaveCount(0);
    await expect(card.getByRole('link')).toHaveCount(3);
  });

  test('os jogos ficam em grade abaixo da introdução, em cartões quadrados com os botões embaixo', async ({
    page,
  }) => {
    await page.goto('/');
    const intro = page.getByText('Joguinhos para te ajudar a decorar');
    const cards = page.getByRole('listitem').getByRole('article');
    const title = cards.first().getByRole('heading');
    const illustration = cards.first().locator('svg').first();
    const play = page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });

    for (const [width, columns] of [
      [1280, 2],
      [768, 2],
      [412, 1],
    ]) {
      await page.setViewportSize({ width, height: 800 });
      const [introBox, first, second] = [
        await box(intro),
        await box(cards.nth(0)),
        await box(cards.nth(1)),
      ];
      expect(introBox.y + introBox.height).toBeLessThanOrEqual(first.y);
      for (const card of [first, second]) expect(card.height).toBeCloseTo(card.width, 0);
      if (columns === 2) expect(second.y).toBeCloseTo(first.y, 0);
      else expect(second.y).toBeGreaterThan(first.y + first.height);

      const [logoBox, textBox, playBox] = [
        await box(illustration),
        await box(title),
        await box(play),
      ];
      // Sem descrição, o brasão ocupa quase toda a altura que sobra das duas linhas de botões.
      expect(logoBox.height).toBeGreaterThan(first.height * 0.33);
      expect(logoBox.y).toBeGreaterThan(first.y);
      expect(logoBox.y + logoBox.height).toBeLessThanOrEqual(textBox.y);
      expect(playBox.y).toBeGreaterThanOrEqual(textBox.y + textBox.height);
    }
  });

  test('em telas estreitas, os botões continuam dentro do cartão', async ({ page }) => {
    await page.goto('/');
    const card = page.getByRole('article').first();
    const play = page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' });
    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const [cardBox, playBox] = [await box(card), await box(play)];
      expect(playBox.y + playBox.height).toBeLessThan(cardBox.y + cardBox.height);
    }
  });

  test('o cabeçalho segue as margens do conteúdo', async ({ page }) => {
    await page.goto('/');
    const header = page.getByRole('banner');
    const themeIcon = header.getByRole('switch').locator('svg');
    const title = header.getByRole('heading', { level: 1, name: 'Devorador de países' });
    const list = page.getByRole('main').getByRole('list');

    for (const width of [1600, 1280, 768, 412]) {
      await page.setViewportSize({ width, height: 800 });
      const iconBox = await box(themeIcon);
      const [titleBox, listBox] = [await box(title), await box(list)];
      expect(titleBox.x).toBeCloseTo(listBox.x, 0);
      expect(iconBox.x + iconBox.width).toBeCloseTo(listBox.x + listBox.width, 0);
    }
  });
});

test.describe('jogadores online no botão "Jogar online"', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  const FLAGS = 'Jogar online Bandeiras do mundo';
  const MAP = 'Jogar online Países no mapa';
  const MINUTE = 60_000;
  /** Intervalo das consultas com o servidor offline. */
  const OFFLINE_INTERVAL = 20_000;

  const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  // O relógio anda normalmente; os testes só o adiantam até a próxima consulta.
  test.beforeEach(({ page }) => page.clock.install());

  async function expectPlayers(page: Page, flags: string, map: string) {
    await expect(link(page, FLAGS)).toHaveAccessibleDescription(flags);
    await expect(link(page, MAP)).toHaveAccessibleDescription(map);
    await expect(page.getByText('Servidor offline')).toHaveCount(0);
  }

  async function expectOffline(page: Page) {
    for (const name of [FLAGS, MAP]) {
      await expect(button(page, name)).toHaveAccessibleDescription('Servidor offline');
      await expect(button(page, name)).toBeDisabled();
      await expect(link(page, name)).toHaveCount(0);
    }
  }

  /** Tempo para a página tratar uma resposta que não muda nada na tela. */
  const settled = (page: Page) =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );

  /** Adianta o relógio até a próxima consulta e espera a página tratar a resposta. */
  async function nextAnswer(page: Page, interval: number) {
    const response = page.waitForResponse('**/players');
    await page.clock.fastForward(interval);
    await (await response).finished();
    await settled(page);
  }

  async function setVisibility(page: Page, state: DocumentVisibilityState) {
    await page.evaluate((value) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, value });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);
  }

  test('cada cartão mostra os jogadores do seu jogo, e o número se atualiza a cada minuto', async ({
    page,
  }) => {
    await mockPlayers(page, { flags: 12, map: 1 });
    await page.goto('/');
    await expectPlayers(page, '12 jogadores online', '1 jogador online');
    await expect(link(page, FLAGS)).toHaveAccessibleName(FLAGS);
    await expect(link(page, FLAGS)).toHaveText('Jogar online12 jogadores online');

    await mockPlayers(page, { flags: 0, map: 1234 });
    await page.clock.fastForward(MINUTE);
    await expectPlayers(page, '0 jogadores online', '1.234 jogadores online');

    // O leitor de tela não anuncia a mudança sozinho.
    await expect(
      link(page, FLAGS).locator(
        'xpath=(ancestor-or-self::* | descendant::*)[@aria-live or @role="status" or @role="alert"]',
      ),
    ).toHaveCount(0);
  });

  test('até a primeira resposta, o botão é um link sem número; em 5 s sem resposta, fica offline', async ({
    page,
  }) => {
    // Nunca responde.
    await page.route('**/players', () => undefined);
    const asked = page.waitForRequest('**/players');
    await page.goto('/');
    await asked;
    await expectPlayers(page, '', '');
    await expect(link(page, FLAGS)).toHaveAttribute('href', '/jogos/bandeiras/online');

    await page.clock.fastForward(5_000);
    await expectOffline(page);
  });

  test('offline, clique, toque e teclado não fazem nada; o servidor volta, e o botão também', async ({
    page,
    hasTouch,
  }) => {
    const opened: string[] = [];
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (/^\/jogos\/\w+\/online$/.test(pathname)) opened.push(pathname);
    });
    await mockPlayers(page, 'offline');
    await page.goto('/');
    await expectOffline(page);

    for (const name of [FLAGS, MAP]) {
      await expect(button(page, name)).toHaveAccessibleName(name);
      await button(page, name).scrollIntoViewIfNeeded();
      const { x, y, width, height } = await box(button(page, name));
      const center = [x + width / 2, y + height / 2] as const;
      await page.mouse.click(...center);
      if (hasTouch) await page.touchscreen.tap(...center);
      // O teclado ainda chega ao botão, para o leitor de tela dizer por que não funciona.
      const title = name.replace('Jogar online ', '');
      await page.getByRole('link', { name: `Configurar ${title}` }).focus();
      await page.keyboard.press('Tab');
      await expect(button(page, name)).toBeFocused();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
    }
    await settled(page);
    await expect(page).toHaveURL('/');

    await mockPlayers(page, { flags: 3, map: 2 });
    await page.clock.fastForward(OFFLINE_INTERVAL);
    await expectPlayers(page, '3 jogadores online', '2 jogadores online');
    expect(opened).toEqual([]);

    // O mesmo clique agora abre: a lista acima procurava a coisa certa.
    await link(page, FLAGS).click();
    await expect(page).toHaveURL('/jogos/bandeiras/online');
    expect(opened).toContain('/jogos/bandeiras/online');
  });

  test('o servidor cai e volta, e o foco continua onde estava', async ({ page }) => {
    await mockPlayers(page);
    await page.goto('/');
    await expectPlayers(page, '12 jogadores online', '1 jogador online');
    await link(page, MAP).focus();

    await mockPlayers(page, 'offline');
    await page.clock.fastForward(MINUTE);
    await expectOffline(page);
    await expect(button(page, MAP)).toBeFocused();

    await mockPlayers(page);
    await page.clock.fastForward(OFFLINE_INTERVAL);
    await expectPlayers(page, '12 jogadores online', '1 jogador online');
    await expect(link(page, MAP)).toBeFocused();

    // Com o foco em outro lugar, o botão não o toma.
    const settings = page.getByRole('link', { name: 'Configurar Países no mapa' });
    await settings.focus();
    await mockPlayers(page, 'offline');
    await page.clock.fastForward(MINUTE);
    await expectOffline(page);
    await expect(settings).toBeFocused();
  });

  test('a recusa por excesso de consultas mantém o que já aparecia', async ({ page }) => {
    await mockPlayers(page);
    await page.goto('/');
    await expectPlayers(page, '12 jogadores online', '1 jogador online');
    await refusePlayers(page, 429);
    await nextAnswer(page, MINUTE);
    await expectPlayers(page, '12 jogadores online', '1 jogador online');

    await mockPlayers(page, 'offline');
    await page.clock.fastForward(MINUTE);
    await expectOffline(page);
    await refusePlayers(page, 429);
    await nextAnswer(page, OFFLINE_INTERVAL);
    await expectOffline(page);
  });

  test('com erro do servidor, só o modo online fica offline', async ({ page }) => {
    await refusePlayers(page, 503);
    await page.goto('/');
    await expectOffline(page);
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page).toHaveURL('/jogos/bandeiras');
    await expect(page.getByText('1 de 10')).toBeVisible();
  });

  test('com a aba oculta não há consultas; ao voltar, há uma na hora', async ({ page }) => {
    await mockPlayers(page);
    await page.goto('/');
    await expectPlayers(page, '12 jogadores online', '1 jogador online');

    // Só daqui em diante: em desenvolvimento, a primeira consulta pode sair duas vezes.
    let asked = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/players') asked++;
    });
    await setVisibility(page, 'hidden');
    await mockPlayers(page, { flags: 5, map: 0 });
    for (let minute = 0; minute < 10; minute++) await page.clock.fastForward(MINUTE);
    await settled(page);
    expect(asked).toBe(0);
    await expectPlayers(page, '12 jogadores online', '1 jogador online');

    await setVisibility(page, 'visible');
    await expectPlayers(page, '5 jogadores online', '0 jogadores online');
    expect(asked).toBe(1);

    // E as consultas de minuto em minuto recomeçam.
    await mockPlayers(page, { flags: 6, map: 0 });
    await page.clock.fastForward(MINUTE);
    await expectPlayers(page, '6 jogadores online', '0 jogadores online');
    expect(asked).toBe(2);
  });

  test('nada muda de tamanho nem de lugar entre os três estados, e a segunda linha é uma só', async ({
    page,
  }) => {
    /** Posição e tamanho de tudo nos cartões, em cada largura. */
    async function measure() {
      const layouts = [];
      for (const width of [320, 412, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        const layout = await page.evaluate(() => {
          const rect = (el: Element | Range) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return { x, y: y + window.scrollY, width, height };
          };
          const cards = [...document.querySelectorAll('article')];
          const inside = (inner: DOMRect, outer: DOMRect) =>
            inner.left >= outer.left &&
            inner.right <= outer.right &&
            inner.top >= outer.top &&
            inner.bottom <= outer.bottom;
          return {
            boxes: cards.map((card) =>
              [card, ...card.querySelectorAll('h2, h3, img, a, button')].map(rect),
            ),
            captions: cards.map((card) => {
              const online = card.querySelector('[aria-label^="Jogar online"]');
              const caption = document.getElementById(
                online?.getAttribute('aria-describedby') ?? '',
              );
              if (!online || !caption) throw new Error('botão sem a segunda linha');
              const text = document.createRange();
              text.selectNodeContents(caption);
              const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
              return {
                lines: new Set([...text.getClientRects()].map(({ top }) => top)).size,
                fits: inside(text.getBoundingClientRect(), online.getBoundingClientRect()),
                smaller: size(caption) < size(online),
                insideCard: inside(online.getBoundingClientRect(), card.getBoundingClientRect()),
              };
            }),
            scrollWidth: document.documentElement.scrollWidth,
          };
        });
        expect(layout.scrollWidth).toBeLessThanOrEqual(width);
        layouts.push(layout);
      }
      return layouts;
    }
    const oneLine = { lines: 1, fits: true, smaller: true, insideCard: true };

    // Recusada, a primeira consulta deixa o botão como antes de qualquer resposta.
    await refusePlayers(page, 429);
    const refused = page.waitForResponse('**/players');
    await page.goto('/');
    await (await refused).finished();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await settled(page);
    await expectPlayers(page, '', '');
    const checking = await measure();

    await mockPlayers(page, { flags: 1234, map: 1 });
    await page.clock.fastForward(MINUTE);
    await expectPlayers(page, '1.234 jogadores online', '1 jogador online');
    const online = await measure();

    await mockPlayers(page, 'offline');
    await page.clock.fastForward(MINUTE);
    await expectOffline(page);
    const offline = await measure();

    const boxes = (layouts: typeof checking) => layouts.map((layout) => layout.boxes);
    expect(boxes(online)).toEqual(boxes(checking));
    expect(boxes(offline)).toEqual(boxes(checking));
    for (const { captions } of [...online, ...offline])
      expect(captions).toEqual([oneLine, oneLine]);
  });
});
