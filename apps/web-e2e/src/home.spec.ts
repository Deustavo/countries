import { expect, type Locator, test } from '@playwright/test';
import { storeGameConfig } from './game-config';

async function box(locator: Locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('elemento não visível');
  return rect;
}

test.describe('página inicial', () => {
  // As medidas são da página parada; a subida e a descida estão em home-transition.spec.ts.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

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

    for (const [title, href] of [
      ['Bandeiras do mundo', '/jogos/bandeiras/online'],
      ['Países no mapa', '/jogos/mapa/online'],
    ] as const) {
      const card = page
        .getByRole('article')
        .filter({ has: page.getByRole('heading', { name: title }) });
      const link = card.getByRole('link', { name: /^Jogar online/ });
      await expect(link).toHaveAccessibleName(`Jogar online ${title}`);
      await expect(link).toHaveAccessibleDescription('');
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
