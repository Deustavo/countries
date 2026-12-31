import { expect, type Page, test } from '@playwright/test';
import { askedCode, globeReady, openGlobe, pickCountry, turnTo, whereIs } from './globe';

const confirm = (page: Page) => page.getByRole('button', { name: 'Confirmar' });
const result = (page: Page) => page.getByRole('region', { name: 'Resultado da resposta' });
const next = (page: Page) => result(page).getByRole('button', { name: 'Continuar' });
const selected = (page: Page) => page.getByText('País selecionado.');

type Scene = {
  view: { lon: number; lat: number; altitude: number; lift: number };
  fitAltitude: number;
  states: Map<string, string>;
};
const view = (page: Page) =>
  page.evaluate(() => {
    const { view, fitAltitude } = (window as unknown as { __globe: Scene }).__globe;
    return { ...view, fitAltitude };
  });
const colors = (page: Page) =>
  page.evaluate(() => Object.fromEntries((window as unknown as { __globe: Scene }).__globe.states));

test.describe('globo', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('joga uma rodada inteira', async ({ page, hasTouch }) => {
    await openGlobe(page, { size: 5, maxAttempts: 1 });
    for (let i = 0; i < 5; i++) {
      const code = await askedCode(page);
      const wrong = code === 'BR' ? 'AR' : 'BR';
      await pickCountry(page, i === 0 ? wrong : code, hasTouch);
      await confirm(page).click();
      await expect(result(page)).toContainText(i === 0 ? 'O certo é:' : 'Você encontrou:');
      await next(page).click();
    }
    await expect(page.getByText('4 de 5 acertos')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  });

  test('tocar de novo no país confirma; um toque duplo, não', async ({ page, hasTouch }) => {
    await openGlobe(page);
    const code = await askedCode(page);
    const { x, y } = await turnTo(page, code);
    // O teste diz a hora de cada toque: com a máquina ocupada, o intervalo de verdade varia.
    const tap = async (time: number) => {
      await page.evaluate((timeStamp) => {
        Object.defineProperty(PointerEvent.prototype, 'timeStamp', {
          configurable: true,
          get: () => timeStamp,
        });
      }, time);
      await (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    };
    await tap(10_000);
    await tap(10_200);
    await expect(selected(page)).toBeAttached();
    await expect(result(page)).toHaveCount(0);
    await tap(10_600);
    await expect(result(page)).toContainText('Você encontrou:');
  });

  test('arrastar gira sem selecionar, com o norte para cima e a página parada', async ({
    page,
  }) => {
    await openGlobe(page);
    const before = await turnTo(page, 'BR');
    await page.mouse.move(before.x, before.y);
    await page.mouse.down();
    await page.mouse.move(before.x + 60, before.y + 30, { steps: 5 });
    await page.mouse.up();
    const after = await whereIs(page, 'BR');
    expect((after?.x ?? 0) - before.x).toBeGreaterThan(40);
    expect((after?.y ?? 0) - before.y).toBeGreaterThan(20);
    await expect(selected(page)).toHaveCount(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('a roda aproxima o ponto sob o cursor; "Afastar" para no globo inteiro', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'não há roda do mouse no celular');
    await openGlobe(page);
    await turnTo(page, 'IT');
    await page.getByRole('button', { name: 'Afastar' }).click();
    const italy = (await whereIs(page, 'IT')) ?? { x: 0, y: 0 };
    const start = await view(page);
    await page.mouse.move(italy.x, italy.y);
    await page.mouse.wheel(0, -240);
    await expect.poll(async () => (await view(page)).altitude).toBeLessThan(start.altitude);
    const after = (await whereIs(page, 'IT')) ?? { x: 0, y: 0 };
    expect(Math.hypot(after.x - italy.x, after.y - italy.y)).toBeLessThan(8);

    const zoomOut = page.getByRole('button', { name: 'Afastar' });
    for (let i = 0; i < 10; i++) await zoomOut.click();
    const end = await view(page);
    expect(end.altitude).toBeCloseTo(end.fitAltitude, 5);
    await expect(selected(page)).toHaveCount(0);
  });

  test('a pinça aproxima sem selecionar nem mudar a escala da página', async ({
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'só no toque');
    await openGlobe(page);
    const start = await view(page);
    const box = await page.locator('canvas').boundingBox();
    if (!box) throw new Error('sem globo');
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', gap?: number) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: gap
          ? [
              { x: cx - gap, y: cy, id: 0 },
              { x: cx + gap, y: cy, id: 1 },
            ]
          : [],
      });
    await touch('touchStart', 30);
    for (const gap of [40, 60, 80, 100]) await touch('touchMove', gap);
    await touch('touchEnd');
    expect((await view(page)).altitude).toBeLessThan(start.altitude * 0.6);
    expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
    await expect(selected(page)).toHaveCount(0);
  });

  test('no mar, o litoral perto conta; longe, a seleção não muda', async ({ page, hasTouch }) => {
    await openGlobe(page);
    const tapAt = async (lon: number, lat: number) => {
      const point = await page.evaluate(
        async ([toLon, toLat]) => {
          const scene = (window as unknown as { __globe: Scene & { resetZoom: () => void } })
            .__globe;
          scene.view = { lon: toLon, lat: toLat, altitude: 1, lift: 0 };
          scene.resetZoom();
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          const box = document.querySelector('canvas')?.getBoundingClientRect() ?? new DOMRect();
          return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        },
        [lon, lat],
      );
      await (hasTouch
        ? page.touchscreen.tap(point.x, point.y)
        : page.mouse.click(point.x, point.y));
    };
    await tapAt(-34, -8.5);
    expect(await colors(page)).toEqual({ BR: 'selected' });
    await tapAt(-28, 5);
    expect(await colors(page)).toEqual({ BR: 'selected' });
    // Extremo leste da Rússia, além do meridiano de 180°.
    await tapAt(-175, 66.5);
    expect(await colors(page)).toEqual({ RU: 'selected' });
    // Somalilândia: conta como Somália.
    await tapAt(45, 9.6);
    expect(await colors(page)).toEqual({ SO: 'selected' });
  });

  test('teclado: Enter seleciona o país sob a mira e, de novo, responde', async ({ page }) => {
    await openGlobe(page);
    const code = await askedCode(page);
    await turnTo(page, code);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('canvas')).toBeFocused();
    await expect(page.locator('canvas + span')).toBeVisible();
    const before = await view(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    expect((await view(page)).lon).toBeCloseTo(before.lon, 5);

    // Mantido pressionado, só seleciona.
    await page.keyboard.down('Enter');
    // eslint-disable-next-line playwright/no-wait-for-timeout -- o intervalo é a regra testada
    await page.waitForTimeout(600);
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(selected(page)).toBeAttached();
    await expect(result(page)).toHaveCount(0);

    await page.keyboard.down('Enter');
    await expect(next(page)).toBeFocused();
    // O mesmo Enter, ainda pressionado, não passa do painel.
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(result(page)).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByText('2 de 10')).toBeVisible();
  });

  test('o fácil não mostra o marcador do Vaticano; o difícil, sim', async ({ page, hasTouch }) => {
    const markers = () =>
      page.evaluate(() =>
        (window as unknown as { __globe: { markedCodes: () => string[] } }).__globe.markedCodes(),
      );
    await openGlobe(page);
    expect(await markers()).toHaveLength(57);
    expect(await markers()).not.toContain('VA');
    // Escolhido por engano, ganha o marcador, para o destaque aparecer.
    await pickCountry(page, 'VA', hasTouch);
    await expect(selected(page)).toBeAttached();
    expect(await markers()).toContain('VA');
    await page.evaluate(() =>
      localStorage.setItem(
        'countries:map-globe:config',
        JSON.stringify({ version: 1, difficulty: 'hard', custom: null }),
      ),
    );
    await page.reload();
    await globeReady(page);
    expect(await markers()).toHaveLength(237);
  });

  for (const [width, height] of [
    [320, 568],
    [568, 320],
    [844, 390],
    [412, 915],
    [1280, 800],
  ]) {
    test(`em ${width} × ${height}, tudo cabe e a resposta fica acima do painel`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      // O nome mais longo da spec, e outros 3 para completar o conjunto.
      await openGlobe(page, { regions: ['Américas'], size: 'endless', maxAttempts: 1 });
      const inside = async () => {
        const size = await page.evaluate(() => {
          const { scrollHeight, scrollWidth, clientHeight, clientWidth } = document.documentElement;
          return { fits: scrollHeight <= clientHeight && scrollWidth <= clientWidth };
        });
        expect(size.fits).toBe(true);
        for (const target of [
          page.getByRole('heading', { level: 1 }),
          page.getByRole('img', { name: /^Bandeira/ }),
          page.locator('canvas'),
        ])
          await expect(target).toBeInViewport({ ratio: 1 });
      };
      await inside();
      for (const name of ['Não sei', 'Confirmar'])
        await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
      const globe = await page.locator('canvas').boundingBox();
      expect(Math.min(globe?.width ?? 0, globe?.height ?? 0)).toBeGreaterThan(220);

      const code = await askedCode(page);
      await page.getByRole('button', { name: 'Não sei' }).click();
      await expect(result(page)).toBeVisible();
      await inside();
      const [answer, panel] = [await whereIs(page, code), await result(page).boundingBox()];
      expect(answer?.y).toBeLessThan(panel?.y ?? 0);
      expect(answer?.y).toBeGreaterThan(globe?.y ?? 0);
      expect(await page.locator('canvas').boundingBox()).toEqual(globe);
      // "Continuar" volta ao globo inteiro, no meio.
      await next(page).click();
      const after = await view(page);
      expect(after.altitude).toBeCloseTo(after.fitAltitude, 5);
      expect(after.lift).toBe(0);
    });
  }

  test('um nome longo aparece inteiro em 320 × 568', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await openGlobe(page, { regions: ['Américas'] });
    const name = page.getByRole('heading', { level: 1 }).locator('span').last();
    for (const text of ['São Vicente e Granadinas', 'Ilhas Geórgia do Sul e Sandwich do Sul']) {
      await name.evaluate((el, value) => (el.textContent = value), text);
      await expect(name).toBeInViewport({ ratio: 1 });
      await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
      expect(await name.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      const [nameBox, globe] = [
        await name.boundingBox(),
        await page.locator('canvas').boundingBox(),
      ];
      expect((nameBox?.y ?? 0) + (nameBox?.height ?? 0)).toBeLessThanOrEqual(globe?.y ?? 0);
    }
  });

  test('virar o celular mantém a pergunta, a seleção e a posição', async ({ page, hasTouch }) => {
    await page.setViewportSize({ width: 412, height: 800 });
    await openGlobe(page);
    const code = await askedCode(page);
    await pickCountry(page, 'BR', hasTouch);
    const { lon, lat } = await view(page);
    await page.setViewportSize({ width: 800, height: 412 });
    await expect.poll(async () => (await page.locator('canvas').boundingBox())?.height).toBe(412);
    expect(await view(page)).toMatchObject({ lon, lat });
    expect(await askedCode(page)).toBe(code);
    expect(await colors(page)).toEqual({ BR: 'selected' });
  });
});

test.describe('carregamento', () => {
  test('enquanto o mapa não chega, a tela avisa e não aceita respostas', async ({ page }) => {
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/globe/world.json', async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/jogos/mapa');
    await expect(page.getByText('Carregando o globo…')).toBeVisible();
    await expect(page.getByText('Encontre no globo')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Não sei' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    release();
    await globeReady(page);
  });

  test('sem o mapa, "Tentar de novo" segue na mesma pergunta', async ({ page }) => {
    await page.route('**/globe/world.json', (route) => route.abort());
    await page.goto('/jogos/mapa');
    await expect(page.getByRole('alert').filter({ hasText: 'globo' })).toBeVisible();
    const code = await askedCode(page);
    await page.unroute('**/globe/world.json');
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await globeReady(page);
    expect(await askedCode(page)).toBe(code);
  });

  test('sem 3D no navegador, a tela explica e dá para sair', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto('/jogos/mapa');
    await expect(page.getByText('Não foi possível mostrar o globo')).toBeVisible();
    await page.getByRole('button', { name: 'Sair da rodada' }).click();
    await page.getByRole('button', { name: 'Abandonar rodada' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('se o navegador descarta o desenho, dá para recuperar', async ({ page }) => {
    await openGlobe(page);
    await page.evaluate(() =>
      (
        window as unknown as { __globe: { renderer: { forceContextLoss: () => void } } }
      ).__globe.renderer.forceContextLoss(),
    );
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await globeReady(page);
  });
});

test('com movimento, o globo gira até a resposta', async ({ page }) => {
  await openGlobe(page);
  const code = await askedCode(page);
  await page.getByRole('button', { name: 'Não sei' }).click();
  await expect
    .poll(async () => {
      const [point, panel] = [await whereIs(page, code), await result(page).boundingBox()];
      return point !== undefined && point.y < (panel?.y ?? 0);
    })
    .toBe(true);
});
