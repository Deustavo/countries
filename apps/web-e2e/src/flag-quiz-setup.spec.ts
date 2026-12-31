import { getCountries, type Region } from '@countries/countries';
import { expect, type Locator, type Page, test } from '@playwright/test';
import { advancedToggle, openAdvanced, storeGameConfig } from './game-config';
import { sheetOpened } from './game-sheet';

const byName = new Map(getCountries().map((c) => [c.name, c]));

const continents = (page: Page) => page.getByRole('group', { name: 'Continentes' });
const chip = (page: Page, region: Region) =>
  continents(page).getByRole('checkbox', { name: new RegExp(`^${region}(\\s|\\(|$)`) });
const QUESTION_TYPES = [
  'Escolher o país',
  'Escolher a bandeira',
  'Escrever o nome',
  'Ligar os pares',
];
const typeChip = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Tipos de pergunta' }).getByRole('checkbox', { name });
const sizeRadio = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Tamanho da rodada' }).getByRole('radio', { name, exact: true });
const attemptsRadio = (page: Page, name: string) =>
  page
    .getByRole('group', { name: 'Tentativas para escrever o nome' })
    .getByRole('radio', { name, exact: true });
/** Aviso das tentativas, em "Escrever o nome". */
const attemptsHint = (page: Page) => page.locator('main form').getByRole('status');
const flagList = (page: Page) => page.getByRole('group', { name: 'Bandeiras' });
const listToggle = (page: Page) => page.getByRole('button', { name: /^Escolher bandeiras/ });
const startButton = (page: Page) => page.getByRole('button', { name: 'Começar' });
const summary = (page: Page) => page.locator('footer [aria-live="polite"]');
const options = (page: Page) =>
  page.getByRole('group', { name: 'Opções de resposta' }).getByRole('button');
const flag = (page: Page) => page.getByRole('img', { name: 'Bandeira a identificar' });

const REGIONS: Region[] = ['África', 'Américas', 'Ásia', 'Europa', 'Oceania', 'Antártida'];

/**
 * Clica no controle como o usuário: no rótulo visível. O checkbox/rádio nativo fica
 * visualmente oculto, então clicar nele direto acertaria o ícone por cima.
 */
async function select(control: Locator) {
  await control.locator('xpath=ancestor::label[1]').click();
  await expect(control).toBeChecked();
}

async function unselect(control: Locator) {
  await control.locator('xpath=ancestor::label[1]').click();
  await expect(control).not.toBeChecked();
}

async function keepOnly(page: Page, keep: Region[]) {
  for (const region of REGIONS) {
    if (!keep.includes(region)) await unselect(chip(page, region));
  }
}

async function openList(page: Page) {
  await listToggle(page).click();
  await expect(listToggle(page)).toHaveAttribute('aria-expanded', 'true');
  // No quadro em que abre, o conteúdo ainda está oculto, e um Tab passaria direto por ele.
  await expect(page.getByRole('searchbox', { name: 'Buscar bandeira' })).toBeVisible();
}

/** Nomes das 4 opções e o código da bandeira exibida. */
async function currentQuestion(page: Page) {
  await expect(options(page)).toHaveCount(4);
  const src = (await flag(page).getAttribute('src')) ?? '';
  const code = src.replace('/flags/', '').replace('.svg', '').toUpperCase();
  const names = (await options(page).allInnerTexts()).map((t) => t.replace(/^\d\s*/, '').trim());
  return { code, names };
}

/** Responde certo (pelo código da bandeira) e continua. */
async function answerCorrectly(page: Page, code: string) {
  const name = getCountries().find((c) => c.code === code)?.name ?? '';
  // Nome exato: por trecho, "Dominica" também acharia "República Dominicana".
  await page
    .getByRole('group', { name: 'Opções de resposta' })
    .getByRole('button', { name, exact: true })
    .click();
  await page.getByRole('button', { name: 'Continuar' }).click();
}

/** Aperta Tab até o foco chegar ao elemento. */
async function tabTo(page: Page, target: Locator, limit = 40) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('o foco não chegou ao elemento');
}

test.describe('configuração do jogo de bandeiras', () => {
  test.beforeEach(async ({ page }) => {
    await storeGameConfig(page);
    await page.goto('/jogos/bandeiras/configurar');
    await expect(startButton(page)).toBeVisible();
    await openAdvanced(page);
  });

  test('só Europa e tamanho 5: 5 perguntas europeias e "N de 5 acertos"', async ({ page }) => {
    await keepOnly(page, ['Europa']);
    await select(sizeRadio(page, '5'));
    await expect(summary(page)).toHaveText('56 bandeiras selecionadas Rodada de 5 perguntas');
    await startButton(page).click();

    for (let i = 0; i < 5; i++) {
      const { code, names } = await currentQuestion(page);
      expect(getCountries().find((c) => c.code === code)?.region).toBe('Europa');
      for (const name of names) expect(byName.get(name)?.region).toBe('Europa');
      await answerCorrectly(page, code);
    }
    await expect(page.getByText(/de 5 acertos/)).toHaveText('5 de 5 acertos');
  });

  test('o Brasil excluído nunca aparece numa rodada infinita das Américas', async ({ page }) => {
    test.setTimeout(180_000);
    await keepOnly(page, ['Américas']);
    await openList(page);
    await unselect(flagList(page).getByRole('checkbox', { name: 'Brasil' }));
    await select(sizeRadio(page, 'Infinita'));
    await expect(summary(page)).toHaveText('48 bandeiras selecionadas Rodada infinita');
    await startButton(page).click();

    for (let i = 0; i < 48; i++) {
      const { code, names } = await currentQuestion(page);
      expect(code).not.toBe('BR');
      expect(names).not.toContain('Brasil');
      await answerCorrectly(page, code);
    }
    await page.getByRole('button', { name: 'Encerrar' }).click();
    await expect(page.getByText(/de 48 acertos/)).toHaveText('48 de 48 acertos');
  });

  test('só a Antártida bloqueia "Começar" com a mensagem', async ({ page }) => {
    await keepOnly(page, ['Antártida']);
    await expect(summary(page)).toHaveText('Selecione pelo menos 4 bandeiras para começar');
    await expect(startButton(page)).toHaveAttribute('aria-disabled', 'true');
    // O Playwright não clica em botões aria-disabled; dispara o clique direto no botão.
    await startButton(page).dispatchEvent('click');
    await expect(options(page)).toHaveCount(0);
    await expect(startButton(page)).toBeVisible();
  });

  test('a configuração usada é lembrada ao abrir a configuração de novo', async ({ page }) => {
    await keepOnly(page, ['Ásia']);
    await select(sizeRadio(page, '20'));
    await openList(page);
    await unselect(flagList(page).getByRole('checkbox', { name: 'Japão' }));
    await select(typeChip(page, 'Ligar os pares'));
    await unselect(typeChip(page, 'Escolher o país'));
    await startButton(page).click();
    await expect(page.getByRole('group', { name: 'Países' }).getByRole('button')).toHaveCount(4);

    await page.goto('/jogos/bandeiras/configurar');
    await expect(startButton(page)).toBeVisible();
    await openAdvanced(page);
    await expect(chip(page, 'Ásia')).toBeChecked();
    for (const region of REGIONS.filter((r) => r !== 'Ásia')) {
      await expect(chip(page, region)).not.toBeChecked();
    }
    await expect(sizeRadio(page, '20')).toBeChecked();
    await expect(typeChip(page, 'Ligar os pares')).toBeChecked();
    for (const type of QUESTION_TYPES.filter((t) => t !== 'Ligar os pares')) {
      await expect(typeChip(page, type)).not.toBeChecked();
    }
    await openList(page);
    await expect(flagList(page).getByRole('checkbox', { name: 'Japão' })).not.toBeChecked();
    await expect(summary(page)).toHaveText('49 bandeiras selecionadas Rodada de 20 perguntas');
  });

  test('2 tentativas: valem na rodada, na configuração e na rodada direta', async ({ page }) => {
    await expect(attemptsRadio(page, '3')).toBeChecked();
    await select(attemptsRadio(page, '2'));
    await select(typeChip(page, 'Escrever o nome'));
    await unselect(typeChip(page, 'Escolher o país'));
    await startButton(page).click();
    await expect(attemptsHint(page)).toHaveText('Você tem 2 tentativas');

    await page.goto('/jogos/bandeiras/configurar');
    await openAdvanced(page);
    await expect(attemptsRadio(page, '2')).toBeChecked();

    await page.goto('/jogos/bandeiras');
    await expect(attemptsHint(page)).toHaveText('Você tem 2 tentativas');
    const field = page.getByRole('textbox', { name: 'Nome do país da bandeira' });
    await field.fill('Atlântida');
    await field.press('Enter');
    await expect(attemptsHint(page)).toHaveText('Nome errado. Resta 1 tentativa');
    await field.fill('Lemúria');
    await field.press('Enter');
    await expect(page.getByRole('region', { name: 'Resultado da resposta' })).toContainText(
      'Não foi dessa vez',
    );
  });

  test('"Mudar configuração" volta à configuração preenchida', async ({ page }) => {
    await keepOnly(page, ['Oceania']);
    await page.getByRole('switch', { name: 'Só países soberanos' }).click();
    await select(sizeRadio(page, '5'));
    await startButton(page).click();
    for (let i = 0; i < 5; i++) {
      const { code } = await currentQuestion(page);
      await answerCorrectly(page, code);
    }
    await page.getByRole('button', { name: 'Mudar configuração' }).click();

    await expect(page.getByRole('heading', { name: 'Configure sua rodada' })).toBeFocused();
    await openAdvanced(page);
    await expect(chip(page, 'Oceania')).toBeChecked();
    await expect(chip(page, 'Europa')).not.toBeChecked();
    await expect(page.getByRole('switch', { name: 'Só países soberanos' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(sizeRadio(page, '5')).toBeChecked();
    await expect(summary(page)).toHaveText('14 bandeiras selecionadas Rodada de 5 perguntas');
  });

  test('o endereço e o título acompanham a tela, também ao recarregar', async ({ page }) => {
    const roundTitle = /^Bandeiras do mundo —/;
    const setupTitle = /^Configurar Bandeiras do mundo —/;
    const progress = page.getByRole('progressbar');
    await select(sizeRadio(page, '5'));
    await expect(page).toHaveTitle(setupTitle);
    await startButton(page).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(page).toHaveTitle(roundTitle);

    await page.reload();
    await expect(progress).toHaveAttribute('aria-valuemax', '5');
    await expect(page).toHaveTitle(roundTitle);

    // Recomeça pela configuração, para o resultado aparecer sem recarregar a página.
    await page.goto('/jogos/bandeiras/configurar');
    await startButton(page).click();
    for (let i = 0; i < 5; i++) {
      const { code } = await currentQuestion(page);
      await answerCorrectly(page, code);
    }
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await page.getByRole('button', { name: 'Mudar configuração' }).click();
    await expect(startButton(page)).toBeVisible();
    await expect(page).toHaveURL(/\/jogos\/bandeiras\/configurar$/);
    await expect(page).toHaveTitle(setupTitle);
  });

  test('só com o teclado: configura, exclui uma bandeira e começa', async ({ page }) => {
    await page.reload();
    // Troca "Escrever o nome" e volta, para a rodada continuar só com "Escolher o país".
    await tabTo(page, typeChip(page, 'Escrever o nome'));
    await page.keyboard.press('Space');
    await expect(typeChip(page, 'Escrever o nome')).toBeChecked();
    await page.keyboard.press('Space');
    await expect(typeChip(page, 'Escrever o nome')).not.toBeChecked();

    await tabTo(page, sizeRadio(page, '10'));
    await page.keyboard.press('ArrowRight');
    await expect(sizeRadio(page, '20')).toBeChecked();

    // Fechada, a seção não recebe foco: dela, Tab vai direto para "Começar".
    await tabTo(page, advancedToggle(page));
    await page.keyboard.press('Tab');
    await expect(startButton(page)).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(advancedToggle(page)).toHaveAttribute('aria-expanded', 'true');

    // África: Tab até o chip e Espaço para desmarcar.
    await tabTo(page, chip(page, 'África'));
    await page.keyboard.press('Space');
    await expect(chip(page, 'África')).not.toBeChecked();

    await tabTo(page, page.getByRole('switch', { name: 'Só países soberanos' }));
    await page.keyboard.press('Space');
    await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'true');

    await tabTo(page, attemptsRadio(page, '3'));
    await page.keyboard.press('ArrowRight');
    await expect(attemptsRadio(page, 'Infinitas')).toBeChecked();

    await tabTo(page, listToggle(page));
    await page.keyboard.press('Enter');
    await tabTo(page, page.getByRole('searchbox', { name: 'Buscar bandeira' }));
    await page.keyboard.type('brasil');
    await tabTo(page, flagList(page).getByRole('checkbox', { name: 'Brasil' }));
    await page.keyboard.press('Space');
    await expect(flagList(page).getByRole('checkbox', { name: 'Brasil' })).not.toBeChecked();

    await tabTo(page, startButton(page));
    await page.keyboard.press('Enter');
    await expect(options(page)).toHaveCount(4);
    await expect(
      page.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeFocused();
  });

  test('só Europa e tamanho 5: "Jogar" na página inicial repete a configuração', async ({
    page,
  }) => {
    await keepOnly(page, ['Europa']);
    await select(sizeRadio(page, '5'));
    await startButton(page).click();
    await expect(options(page)).toHaveCount(4);

    await page.getByRole('button', { name: 'Sair da rodada' }).click();
    await page.getByRole('button', { name: 'Abandonar rodada' }).click();
    await page.getByRole('link', { name: 'Jogar sozinho Bandeiras do mundo' }).click();
    await expect(page).toHaveURL(/\/jogos\/bandeiras$/);
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '5');
    await expect(startButton(page)).toHaveCount(0);
    for (let i = 0; i < 5; i++) {
      const { code, names } = await currentQuestion(page);
      for (const name of names) expect(byName.get(name)?.region).toBe('Europa');
      await answerCorrectly(page, code);
    }
    await expect(page.getByText(/de 5 acertos/)).toHaveText('5 de 5 acertos');
  });

  test('sair pelo "×" não salva as mudanças', async ({ page }) => {
    await select(sizeRadio(page, '5'));
    await page.getByRole('link', { name: 'Sair do jogo' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole('link', { name: 'Configurar Bandeiras do mundo' }).click();
    await expect(sizeRadio(page, '10')).toBeChecked();
    await page.goto('/jogos/bandeiras');
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '10');
  });
});

test.describe('tipos de pergunta na configuração', () => {
  test('na primeira visita, os quatro vêm marcados; sem nenhum, "Começar" fica bloqueado', async ({
    page,
  }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await expect(startButton(page)).toBeVisible();
    for (const type of QUESTION_TYPES) await expect(typeChip(page, type)).toBeChecked();
    for (const type of QUESTION_TYPES) await unselect(typeChip(page, type));
    await expect(summary(page)).toHaveText('Selecione pelo menos um tipo de pergunta para começar');
    await expect(startButton(page)).toHaveAttribute('aria-disabled', 'true');
  });

  test('uma configuração da versão 1 continua valendo, com todos os tipos', async ({ page }) => {
    await storeGameConfig(page, {
      version: 1,
      questionTypes: undefined,
      regions: ['Europa'],
      size: 5,
    });
    await page.goto('/jogos/bandeiras/configurar');
    await expect(summary(page)).toHaveText('56 bandeiras selecionadas Rodada de 5 perguntas');
    await openAdvanced(page);
    await expect(chip(page, 'Europa')).toBeChecked();
    await expect(chip(page, 'Ásia')).not.toBeChecked();
    for (const type of QUESTION_TYPES) await expect(typeChip(page, type)).toBeChecked();
  });

  test('uma configuração da versão 2 continua valendo, com 3 tentativas', async ({ page }) => {
    await storeGameConfig(page, {
      version: 2,
      questionTypes: ['type-name'],
      regions: ['Europa'],
      size: 5,
    });
    await page.goto('/jogos/bandeiras/configurar');
    await expect(summary(page)).toHaveText('56 bandeiras selecionadas Rodada de 5 perguntas');
    await openAdvanced(page);
    for (const region of REGIONS) {
      await expect(chip(page, region)).toBeChecked({ checked: region === 'Europa' });
    }
    for (const type of QUESTION_TYPES) {
      await expect(typeChip(page, type)).toBeChecked({ checked: type === 'Escrever o nome' });
    }
    await expect(attemptsRadio(page, '3')).toBeChecked();
  });
});

/**
 * Aciona o título da lista e mede a altura do conteúdo a cada quadro, até a transição
 * terminar. Com `reverse`, aciona o título de novo no primeiro quadro no meio do caminho e
 * devolve as alturas a partir daí.
 */
function toggleAndSample(page: Page, { reverse = false } = {}) {
  return listToggle(page).evaluate(
    (button: HTMLButtonElement, reverseMidway) =>
      new Promise<{ start: number; heights: number[] }>((resolve, reject) => {
        const content = document.getElementById(button.getAttribute('aria-controls') ?? '');
        if (!content) return reject(new Error('conteúdo da lista não encontrado'));
        const height = () => content.getBoundingClientRect().height;
        const initial = height();
        let start = initial;
        let heights: number[] = [];
        let reversed = false;
        let idleFrames = 0;
        const sample = () => {
          const current = height();
          // Alguns quadros seguidos sem transição: a primeira só começa no quadro seguinte.
          idleFrames = content.getAnimations().length > 0 ? 0 : idleFrames + 1;
          heights.push(current);
          if (reverseMidway && !reversed && Math.abs(current - initial) > 1) {
            reversed = true;
            start = current;
            heights = [];
            idleFrames = 0;
            button.click();
          }
          if (idleFrames > 5) resolve({ start, heights });
          else requestAnimationFrame(sample);
        };
        button.click();
        requestAnimationFrame(sample);
      }),
    reverse,
  );
}

/** Espera o título da lista parar no topo da tela, logo abaixo do aviso de rolagem (48 px). */
async function expectListAtTop(page: Page) {
  const top = () => listToggle(page).evaluate((button) => button.getBoundingClientRect().top);
  await expect.poll(top).toBeLessThan(64);
  expect(await top()).toBeGreaterThanOrEqual(48);
}

const isSorted = (values: number[]) => values.every((v, i) => i === 0 || v >= values[i - 1]);

test.describe('configurações avançadas', () => {
  test('começam fechadas; fechar e reabrir mantém os ajustes', async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await expect(advancedToggle(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(typeChip(page, 'Ligar os pares')).toBeVisible();
    await expect(sizeRadio(page, '10')).toBeAttached();
    await expect(continents(page)).toHaveCount(0);

    await openAdvanced(page);
    await unselect(chip(page, 'Europa'));
    const withoutEurope = '37 bandeiras selecionadas Rodada de 10 perguntas';
    await expect(summary(page)).toHaveText(withoutEurope);
    await advancedToggle(page).click();
    await expect(continents(page)).toBeHidden();
    await expect(summary(page)).toHaveText(withoutEurope);
    await openAdvanced(page);
    await expect(chip(page, 'Europa')).not.toBeChecked();
  });

  test('com bandeiras de menos guardadas, já vêm abertas', async ({ page }) => {
    await storeGameConfig(page, { regions: ['Antártida'] });
    await page.goto('/jogos/bandeiras');
    await expect(summary(page)).toHaveText('Selecione pelo menos 4 bandeiras para começar');
    await expect(advancedToggle(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(chip(page, 'Antártida')).toBeChecked();
  });

  for (const width of [320, 1280]) {
    test(`abertas, com a lista, cabem na largura de ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/jogos/bandeiras/configurar');
      await openAdvanced(page);
      await openList(page);
      await expect(flagList(page).getByRole('checkbox', { name: 'Brasil' })).toBeAttached();
      // A seção corta o que passa dela: confere os controles, e não só a página.
      const cut = await advancedToggle(page).evaluate((button) => {
        const content = document.getElementById(button.getAttribute('aria-controls') ?? '');
        const right = content?.getBoundingClientRect().right ?? 0;
        return [...(content?.querySelectorAll('label, button, input, legend') ?? [])]
          .filter(
            (el) => el.getBoundingClientRect().right > right || el.scrollWidth > el.clientWidth + 1,
          )
          .filter((el) => !el.matches('input'))
          .map((el) => el.textContent);
      });
      expect(cut).toEqual([]);
    });
  }
});

test.describe('lista "Escolher bandeiras" recolhível', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await expect(startButton(page)).toBeVisible();
    await openAdvanced(page);
  });

  test('abre e fecha animando a altura, sem saltos para trás', async ({ page }) => {
    const opening = await toggleAndSample(page);
    const full = opening.heights.at(-1) ?? 0;
    expect(opening.start).toBe(0);
    expect(full).toBeGreaterThan(500);
    expect(opening.heights.some((h) => h > 0 && h < full)).toBe(true);
    expect(isSorted(opening.heights)).toBe(true);

    const closing = await toggleAndSample(page);
    expect(closing.start).toBe(full);
    expect(closing.heights.at(-1)).toBe(0);
    expect(closing.heights.some((h) => h > 0 && h < full)).toBe(true);
    expect(isSorted(closing.heights.toReversed())).toBe(true);
  });

  test('acionar no meio da animação a inverte a partir da altura atual', async ({ page }) => {
    const full = (await toggleAndSample(page)).heights.at(-1) ?? 0;

    // Fecha e, no meio do caminho, reabre.
    const reopened = await toggleAndSample(page, { reverse: true });
    expect(reopened.start).toBeGreaterThan(0);
    expect(reopened.start).toBeLessThan(full);
    expect(Math.min(...reopened.heights)).toBeGreaterThan(0);
    expect(reopened.heights.at(-1)).toBe(full);
    await expect(listToggle(page)).toHaveAttribute('aria-expanded', 'true');

    // Fecha de vez; depois abre e, no meio do caminho, fecha.
    await toggleAndSample(page);
    const reclosed = await toggleAndSample(page, { reverse: true });
    expect(reclosed.start).toBeGreaterThan(0);
    expect(Math.max(...reclosed.heights)).toBeLessThan(full);
    expect(reclosed.heights.at(-1)).toBe(0);
    await expect(listToggle(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('ao abrir, a página rola até a lista ficar no topo; ao fechar, não rola', async ({
    page,
  }) => {
    await sheetOpened(page);
    await openList(page);
    await expectListAtTop(page);

    const scrolls = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let calls = 0;
          Element.prototype.scrollIntoView = () => void calls++;
          setTimeout(() => resolve(calls), 600);
        }),
    );
    await listToggle(page).click();
    expect(await scrolls).toBe(0);
  });

  test('Tab pula o conteúdo da lista fechada, mesmo depois de aberta uma vez', async ({ page }) => {
    await listToggle(page).focus();
    await page.keyboard.press('Tab');
    await expect(startButton(page)).toBeFocused();

    await openList(page);
    await listToggle(page).click();
    await expect(listToggle(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(listToggle(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(startButton(page)).toBeFocused();
  });

  test('o rodapé fixo não cobre o item com foco do teclado', async ({ page }) => {
    await openList(page);
    await listToggle(page).focus();
    let tiles = 0;
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press('Tab');
      const covered = () =>
        page.evaluate(() => {
          const focused = document.activeElement;
          const footer = document.querySelector('footer');
          if (!focused || !footer) throw new Error('sem foco ou sem rodapé');
          const item = focused.closest('label') ?? focused;
          return item.getBoundingClientRect().bottom - footer.getBoundingClientRect().top;
        });
      // A página pode ainda estar rolando até a lista.
      await expect.poll(covered).toBeLessThanOrEqual(0);
      if (await page.locator('[aria-label="Bandeiras"] input:focus').count()) tiles++;
    }
    expect(tiles).toBeGreaterThan(10);
  });

  test('nenhuma bandeira da lista é pedida antes da primeira abertura', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/flags/')) requested.push(request.url());
    });
    await page.reload({ waitUntil: 'networkidle' });
    await expect(startButton(page)).toBeVisible();
    await openAdvanced(page);
    expect(requested).toEqual([]);

    await openList(page);
    await expect.poll(() => requested.length).toBeGreaterThan(0);
  });

  test.describe('com movimento reduzido', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('ao abrir, a lista vai para o topo da tela', async ({ page }) => {
      await openList(page);
      await expectListAtTop(page);
    });

    test('abre e fecha de uma vez', async ({ page }) => {
      const opening = await toggleAndSample(page);
      expect(opening.heights[0]).toBeGreaterThan(500);
      expect(new Set(opening.heights).size).toBe(1);
      const closing = await toggleAndSample(page);
      expect(new Set(closing.heights)).toEqual(new Set([0]));
    });
  });
});

test.describe('aviso de mais conteúdo para rolar', () => {
  const hint = (page: Page, edge: 'top' | 'bottom') => page.locator(`[data-scroll-hint="${edge}"]`);

  async function expectHints(page: Page, { top, bottom }: { top: boolean; bottom: boolean }) {
    await expect(hint(page, 'top')).toHaveAttribute('data-visible', String(top));
    await expect(hint(page, 'bottom')).toHaveAttribute('data-visible', String(bottom));
  }

  const scrollTo = (page: Page, position: 'middle' | 'end') =>
    page.evaluate((to) => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, to === 'end' ? end : end / 2);
    }, position);

  test.beforeEach(async ({ page }) => {
    await page.goto('/jogos/bandeiras/configurar');
    await expect(startButton(page)).toBeVisible();
    await sheetOpened(page);
  });

  test.describe('em tela baixa', () => {
    test.use({
      viewport: { width: 880, height: 560 },
      contextOptions: { reducedMotion: 'reduce' },
    });

    test('mostra as direções em que ainda há itens', async ({ page }) => {
      await expectHints(page, { top: false, bottom: true });
      await openAdvanced(page);
      // Com movimento reduzido, a rolagem ao abrir é imediata e não disputa com a do teste.
      await expect(hint(page, 'top')).toHaveAttribute('data-visible', 'true');
      await scrollTo(page, 'middle');
      await expectHints(page, { top: true, bottom: true });
      await scrollTo(page, 'end');
      await expectHints(page, { top: true, bottom: false });
    });

    test('não cobre o controle com foco do teclado', async ({ page }) => {
      await openAdvanced(page);
      await openList(page);
      await expectHints(page, { top: true, bottom: true });
      await listToggle(page).focus();
      for (const key of [...Array(20).fill('Tab'), ...Array(20).fill('Shift+Tab')]) {
        await page.keyboard.press(key);
        const covered = await page.evaluate(() => {
          const focused = document.activeElement;
          if (!focused || focused.closest('footer')) return [];
          const item = (focused.closest('label') ?? focused).getBoundingClientRect();
          return [...document.querySelectorAll('[data-scroll-hint][data-visible="true"]')]
            .map((element) => element.firstElementChild?.getBoundingClientRect())
            .filter((fade) => fade && item.top < fade.bottom - 1 && item.bottom > fade.top + 1);
        });
        expect(covered, key).toEqual([]);
      }
    });
  });

  test.describe('em tela alta', () => {
    test.use({ viewport: { width: 1000, height: 1000 } });

    test('só aparece quando a lista aberta passa da tela', async ({ page }) => {
      await expectHints(page, { top: false, bottom: false });
      await openAdvanced(page);
      await openList(page);
      await expect(hint(page, 'bottom')).toHaveAttribute('data-visible', 'true');
    });
  });
});
