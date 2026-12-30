import { getCountries, getCountry } from '@countries/countries';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CONFIG_STORAGE_KEY, type ConfigStorage } from '../config-storage';
import type { MaxAttemptsOption } from '../config';
import { FlagQuizGame } from '../FlagQuizGame';
import { seededRng } from '../rng';
import type { QuestionType } from '../round';

const catalog = getCountries();

/** Começa direto uma rodada só com o tipo pedido e, se for o caso, só com alguns países. */
async function renderRound(
  type: QuestionType,
  only?: string[],
  maxAttempts: MaxAttemptsOption = 3,
) {
  const user = userEvent.setup();
  const excluded = only ? catalog.map((c) => c.code).filter((c) => !only.includes(c)) : [];
  const config = JSON.stringify({
    version: 3,
    questionTypes: [type],
    excluded,
    size: 5,
    maxAttempts,
  });
  const storage: ConfigStorage = {
    getItem: (key) => (key === CONFIG_STORAGE_KEY ? config : null),
    setItem: () => undefined,
  };
  render(<FlagQuizGame catalog={catalog} rng={seededRng(1)} storage={storage} startAt="round" />);
  await screen.findByRole('progressbar');
  return user;
}

/** País da bandeira de uma imagem ou do botão que a contém. */
function countryOf(element: HTMLElement) {
  const img = element.matches('img') ? element : element.querySelector('img');
  const code = (img?.getAttribute('src') ?? '').replace('/flags/', '').replace('.svg', '');
  const country = getCountry(code);
  if (!country) throw new Error('bandeira desconhecida');
  return country;
}

const title = () => screen.getByRole('heading', { level: 1 });
const feedback = () => screen.queryByRole('region', { name: 'Resultado da resposta' });
const status = () =>
  within(screen.getByRole('region', { name: 'Resultado da resposta' })).getByRole('status');
const stamp = () => screen.queryByText(/^Visto (concedido|negado)/);
const buttons = (group: string) =>
  within(screen.getByRole('group', { name: group })).getAllByRole('button');
const continueButton = () => screen.getByRole('button', { name: 'Continuar' });

describe('Escolher a bandeira', () => {
  const options = () => buttons('Opções de resposta');
  /** Nome pedido: a descrição do título. */
  const asked = () => document.getElementById(title().getAttribute('aria-describedby') ?? '')!;
  const find = (correct: boolean) =>
    options().find((b) => (countryOf(b).name === asked().textContent) === correct)!;

  it('mostra um nome e 4 bandeiras com nomes genéricos, uma delas certa', async () => {
    await renderRound('name-to-flag');
    expect(title()).toHaveTextContent('Qual é a bandeira deste país?');
    expect(title()).toHaveFocus();
    expect(title()).toHaveAccessibleDescription(asked().textContent!);
    expect(options()).toHaveLength(4);
    options().forEach((b, i) => expect(b).toHaveAccessibleName(`Bandeira ${i + 1}`));
    const names = options().map((b) => countryOf(b).name);
    expect(new Set(names).size).toBe(4);
    expect(names).toContain(asked().textContent);
  });

  it('acerto: verde com "certa", feedback positivo e carimbo com o país', async () => {
    const user = await renderRound('name-to-flag');
    const name = asked().textContent;
    const right = find(true);
    await user.click(right);
    expect(right).toHaveClass('[--ticket-fill:var(--color-success-soft)]');
    expect(within(right).getByText('certa')).toBeInTheDocument();
    expect(status()).toHaveTextContent('Mandou bem!');
    expect(stamp()).toHaveTextContent(`Visto concedido${name}`);
    await user.click(continueButton());
    expect(stamp()).not.toBeInTheDocument();
  });

  it('erro: mostra de que país é a bandeira escolhida e destaca a certa', async () => {
    const user = await renderRound('name-to-flag');
    const wrong = find(false);
    const right = find(true);
    const chosen = countryOf(wrong).name;
    await user.click(wrong);
    expect(wrong).toHaveClass('[--ticket-fill:var(--color-danger-soft)]');
    expect(wrong).toHaveAccessibleName(new RegExp(`^${chosen}\\s*\\(sua resposta, incorreta\\)`));
    expect(right).toHaveClass('motion-safe:animate-bounce-reveal');
    expect(status()).toHaveTextContent(`Você escolheu: ${chosen}`);
    expect(stamp()).toHaveTextContent(`Visto negado${asked().textContent}`);
  });

  it('a tecla 3 escolhe a terceira bandeira', async () => {
    const user = await renderRound('name-to-flag');
    const third = options()[2];
    await user.keyboard('3');
    expect(third).toHaveAccessibleName(/sua resposta/);
  });
});

describe('Escrever o nome', () => {
  const field = () => screen.getByRole('textbox', { name: 'Nome do país da bandeira' });
  const flagName = () =>
    countryOf(screen.getByRole('img', { name: /^Bandeira a identificar/ })).name;
  const answered = () => feedback() !== null;
  /** Aviso das tentativas, junto ao campo. */
  const hint = () => document.getElementById(field().getAttribute('aria-describedby') ?? '')!;
  const verify = () => screen.getByRole('button', { name: 'Verificar' });

  it('o campo começa com o foco e não sugere nem corrige nomes', async () => {
    const user = await renderRound('type-name');
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute('autocomplete', 'off');
    expect(field()).toHaveAttribute('autocorrect', 'off');
    expect(field()).toHaveAttribute('spellcheck', 'false');
    await user.keyboard('{Enter}');
    expect(answered()).toBe(false);
  });

  it('Enter avalia: acerto mantém o texto, bloqueia o campo e leva o foco a "Continuar"', async () => {
    const user = await renderRound('type-name');
    const name = flagName();
    await user.keyboard(`${name.toUpperCase()}{Enter}`);
    expect(status()).toHaveTextContent('Mandou bem!');
    expect(stamp()).toHaveTextContent(`Visto concedido${name}`);
    expect(continueButton()).toHaveFocus();
    expect(field()).toHaveAttribute('readonly');
    await user.type(field(), 'x');
    expect(field()).toHaveValue(name.toUpperCase());
  });

  it('com o foco no campo já respondido, Enter continua, e o próximo campo vem vazio', async () => {
    const user = await renderRound('type-name', undefined, 1);
    await user.keyboard('Atlântida{Enter}');
    await user.click(field());
    await user.keyboard('{Enter}');
    expect(answered()).toBe(false);
    expect(screen.getByText('2 de 5')).toBeInTheDocument();
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
  });

  it('"Verificar" com texto errado na única tentativa: marca o campo e mostra o nome correto', async () => {
    const user = await renderRound('type-name', undefined, 1);
    const name = flagName();
    await user.type(field(), 'Atlântida');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(status()).toHaveTextContent(`Resposta correta: ${name}`);
    expect(stamp()).toHaveTextContent(`Visto negado${name}`);
    expect(hint()).toBeEmptyDOMElement();
  });

  it('antes da primeira tentativa, informa quantas há', async () => {
    await renderRound('type-name');
    expect(hint()).toHaveTextContent(/^Você tem 3 tentativas$/);
    expect(hint()).toHaveAttribute('role', 'status');
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('tentativa errada: limpa e marca o campo, avisa quantas restam e não revela a resposta', async () => {
    const user = await renderRound('type-name');
    const name = flagName();
    await user.keyboard('Atlântida{Enter}');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveValue('');
    expect(field()).not.toHaveAttribute('readonly');
    expect(hint()).toHaveTextContent(/^Nome errado\. Restam 2 tentativas$/);
    expect(answered()).toBe(false);
    expect(stamp()).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument();
    expect(document.body.innerHTML).not.toContain(name);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('"Verificar" com o mouse e um nome errado limpa o campo e devolve o foco a ele', async () => {
    const user = await renderRound('type-name');
    await user.type(field(), 'Atlântida');
    await user.click(verify());
    expect(field()).toHaveFocus();
    expect(field()).toHaveValue('');
  });

  it('escrever de novo tira a marca de erro e mantém a contagem', async () => {
    const user = await renderRound('type-name');
    await user.keyboard('Atlântida{Enter}B');
    expect(field()).toHaveValue('B');
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(hint()).toHaveTextContent(/^Restam 2 tentativas$/);
  });

  it('o mesmo nome, com outra grafia, não gasta tentativa e volta a mostrar o erro', async () => {
    const user = await renderRound('type-name');
    await user.keyboard('Atlântida{Enter}{Enter}');
    expect(hint()).toHaveTextContent(/^Nome errado\. Restam 2 tentativas$/);
    await user.keyboard('atlantida{Enter}');
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(hint()).toHaveTextContent(/^Nome errado\. Restam 2 tentativas$/);
  });

  it('o campo treme a cada nome errado, inclusive na última tentativa', async () => {
    const user = await renderRound('type-name', undefined, 2);
    const box = field().parentElement;
    expect(box).not.toHaveClass('motion-safe:animate-shake');
    await user.keyboard('Atlântida{Enter}');
    expect(box).toHaveClass('motion-safe:animate-shake');
    await user.keyboard('s');
    expect(box).not.toHaveClass('motion-safe:animate-shake');
    await user.keyboard('{Enter}');
    expect(answered()).toBe(true);
    expect(box).toHaveClass('motion-safe:animate-shake');
  });

  it('"Não sei" marca o erro sem tremer o campo', async () => {
    const user = await renderRound('type-name');
    await user.click(screen.getByRole('button', { name: 'Não sei' }));
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field().parentElement).not.toHaveClass('motion-safe:animate-shake');
  });

  it('acerto na 2ª tentativa é acerto', async () => {
    const user = await renderRound('type-name');
    const name = flagName();
    await user.keyboard('Atlântida{Enter}');
    await user.keyboard(`${name}{Enter}`);
    expect(status()).toHaveTextContent('Mandou bem!');
    expect(field()).toHaveValue(name);
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(continueButton()).toHaveFocus();
  });

  it('esgotar as tentativas é erro, e a pergunta seguinte volta a ter 3', async () => {
    const user = await renderRound('type-name');
    const name = flagName();
    for (const wrong of ['Atlântida', 'Lemúria', 'Eldorado']) {
      expect(answered()).toBe(false);
      await user.keyboard(`${wrong}{Enter}`);
    }
    expect(status()).toHaveTextContent(`Resposta correta: ${name}`);
    expect(field()).toHaveValue('Eldorado');
    expect(continueButton()).toHaveFocus();
    await user.click(continueButton());
    expect(hint()).toHaveTextContent(/^Você tem 3 tentativas$/);
    expect(field()).toHaveValue('');
  });

  it('com tentativas infinitas, só o acerto ou "Não sei" encerra a pergunta', async () => {
    const user = await renderRound('type-name', undefined, 'unlimited');
    const name = flagName();
    expect(hint()).toHaveTextContent(/^Você tem tentativas infinitas$/);
    for (const wrong of ['Atlântida', 'Lemúria', 'Eldorado', 'Nárnia', 'Oz', 'Gondor']) {
      await user.keyboard(`${wrong}{Enter}`);
      expect(answered()).toBe(false);
      expect(hint()).toHaveTextContent(/^Nome errado\. Tente de novo$/);
    }
    await user.keyboard(`${name}{Enter}`);
    expect(status()).toHaveTextContent('Mandou bem!');
  });

  it('"Não sei" depois de errar encerra a pergunta', async () => {
    const user = await renderRound('type-name');
    await user.keyboard('Atlântida{Enter}');
    await user.click(screen.getByRole('button', { name: 'Não sei' }));
    expect(status()).toHaveTextContent('Não foi dessa vez');
    expect(field()).toHaveValue('');
  });

  it('"Verificar" sem texto não avalia e devolve o foco ao campo', async () => {
    const user = await renderRound('type-name');
    await user.type(field(), '   ');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(answered()).toBe(false);
    expect(field()).toHaveFocus();
  });

  it('"Não sei" conta como erro e mostra o nome correto', async () => {
    const user = await renderRound('type-name');
    const name = flagName();
    await user.click(screen.getByRole('button', { name: 'Não sei' }));
    expect(status()).toHaveTextContent('Não foi dessa vez');
    expect(status()).toHaveTextContent(`Resposta correta: ${name}`);
    expect(screen.getByRole('button', { name: 'Não sei' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('números digitados no campo não são atalhos', async () => {
    const user = await renderRound('type-name');
    await user.keyboard('123');
    expect(field()).toHaveValue('123');
    expect(answered()).toBe(false);
  });

  it('acerto com outro nome informa o nome usado no jogo', async () => {
    const user = await renderRound('type-name', ['NL', 'US', 'CZ', 'GB']);
    const aliases: Record<string, string> = {
      'Países Baixos': 'holanda',
      'Estados Unidos': 'eua',
      Tchéquia: 'republica tcheca',
      'Reino Unido': 'gra bretanha',
    };
    const name = flagName();
    await user.keyboard(`${aliases[name]}{Enter}`);
    expect(status()).toHaveTextContent('Mandou bem!');
    expect(status()).toHaveTextContent(`No jogo: ${name}`);
  });
});

describe('Ligar os pares', () => {
  const flags = () => buttons('Bandeiras');
  const names = () => buttons('Países');
  const nameOf = (flag: HTMLElement) =>
    names().find((b) => b.textContent?.includes(countryOf(flag).name))!;
  const otherThan = (flag: HTMLElement) => names().find((b) => b !== nameOf(flag))!;
  const live = () => document.querySelector('main [aria-live="polite"]');

  it('mostra 4 bandeiras com nomes genéricos e os 4 nomes correspondentes', async () => {
    await renderRound('match-pairs');
    expect(title()).toHaveTextContent('Ligue cada bandeira ao seu país');
    expect(title()).toHaveFocus();
    expect(names()).toHaveLength(4);
    flags().forEach((b, i) => expect(b).toHaveAccessibleName(`Bandeira ${i + 1}`));
    expect(new Set(flags().map(nameOf)).size).toBe(4);
  });

  it('par certo: os dois com a mesma letra, bloqueados e anunciados', async () => {
    const user = await renderRound('match-pairs');
    const flag = flags()[0];
    const name = nameOf(flag);
    await user.click(flag);
    expect(flag).toHaveAttribute('aria-pressed', 'true');
    await user.click(name);
    for (const tile of [flag, name]) {
      expect(tile).toHaveClass('[--ticket-fill:var(--color-success-soft)]');
      expect(tile).toHaveAttribute('aria-disabled', 'true');
      expect(tile).toHaveAccessibleName(new RegExp(`^${countryOf(flag).name}\\s*\\(par A\\)$`));
    }
    expect(live()).toHaveTextContent(`Par A ligado: ${countryOf(flag).name}`);
    expect(name).toHaveFocus();
  });

  it('também liga começando pelo nome', async () => {
    const user = await renderRound('match-pairs');
    const flag = flags()[1];
    await user.click(nameOf(flag));
    await user.click(flag);
    expect(flag).toHaveAccessibleName(/\(par A\)$/);
  });

  it('par errado: vermelho, anunciado e liberado para tentar de novo', async () => {
    const user = await renderRound('match-pairs');
    const flag = flags()[0];
    const wrong = otherThan(flag);
    await user.click(flag);
    await user.click(wrong);
    for (const tile of [flag, wrong]) {
      expect(tile).toHaveClass(
        '[--ticket-fill:var(--color-danger-soft)]',
        'motion-safe:animate-shake',
      );
      expect(tile).not.toHaveAttribute('aria-disabled');
      expect(tile).toHaveAttribute('aria-pressed', 'false');
    }
    expect(live()).toHaveTextContent('Par errado, tente de novo. 1 erro até agora.');
    // A bandeira continua sem dizer de que país é.
    expect(flag).toHaveAccessibleName(/^Bandeira 1\s*\(par errado\)$/);

    await user.click(flag);
    expect(wrong).not.toHaveClass('[--ticket-fill:var(--color-danger-soft)]');
    await user.click(nameOf(flag));
    expect(flag).toHaveAccessibleName(/\(par A\)$/);
  });

  it('completar sem erros é acerto, sem carimbo', async () => {
    const user = await renderRound('match-pairs');
    for (const flag of flags()) {
      expect(feedback()).not.toBeInTheDocument();
      await user.click(flag);
      await user.click(nameOf(flag));
    }
    expect(status()).toHaveTextContent('Mandou bem!');
    expect(stamp()).not.toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    await user.click(continueButton());
    for (const tile of [...flags(), ...names()]) expect(tile).not.toHaveAttribute('aria-disabled');
  });

  it('completar com 2 erros conta como um erro e informa quantos foram', async () => {
    const user = await renderRound('match-pairs');
    for (let i = 0; i < 2; i++) {
      await user.click(flags()[0]);
      await user.click(otherThan(flags()[0]));
    }
    for (const flag of flags()) {
      await user.click(flag);
      await user.click(nameOf(flag));
    }
    expect(status()).toHaveTextContent('Não foi dessa vez');
    expect(status()).toHaveTextContent('Você errou 2 ligações');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  it('teclado: 1–4 escolhem as bandeiras e 5–8, os nomes', async () => {
    const user = await renderRound('match-pairs');
    for (const [i, flag] of flags().entries()) {
      const position = names().indexOf(nameOf(flag));
      await user.keyboard(String(i + 1));
      expect(flag).toHaveAttribute('aria-pressed', 'true');
      await user.keyboard(String(position + 5));
      expect(flag).toHaveAttribute('aria-disabled', 'true');
    }
    expect(status()).toHaveTextContent('Mandou bem!');
  });
});

describe('sigla do continente', () => {
  const LOOKALIKES = ['RO', 'TD', 'BR', 'JP'];
  const EXPECTED: Record<string, [tag: string, region: string] | undefined> = {
    RO: ['EU', 'da Europa'],
    TD: ['AF', 'da África'],
  };
  const tagOf = (element: HTMLElement) =>
    element.querySelector('[data-image-tag]')?.textContent ?? undefined;
  const prompt = () => screen.getByRole('img', { name: /^Bandeira a identificar/ });

  /** Confere a sigla e o nome acessível de cada bandeira de um grupo de botões. */
  function expectTags(tiles: HTMLElement[]) {
    expect(tiles).toHaveLength(4);
    tiles.forEach((tile, i) => {
      const expected = EXPECTED[countryOf(tile).code];
      expect(tagOf(tile)).toBe(expected?.[0]);
      expect(tile).toHaveAccessibleName(
        expected ? `Bandeira ${i + 1}, ${expected[1]}` : `Bandeira ${i + 1}`,
      );
    });
  }

  it.each(['flag-to-name', 'type-name'] as const)(
    '%s: a bandeira perguntada traz a sigla só se tem uma parecida',
    async (type) => {
      const user = await renderRound(type, LOOKALIKES);
      const seen: string[] = [];
      for (let i = 0; i < 4; i++) {
        const { code, name } = countryOf(prompt());
        const expected = EXPECTED[code];
        seen.push(code);
        expect(tagOf(prompt().closest('main')!)).toBe(expected?.[0]);
        expect(prompt()).toHaveAccessibleName(
          expected ? `Bandeira a identificar, ${expected[1]}` : 'Bandeira a identificar',
        );
        if (type === 'type-name') await user.keyboard(`${name}{Enter}`);
        else await user.click(buttons('Opções de resposta')[0]);
        await user.click(continueButton());
      }
      expect(seen.sort()).toEqual([...LOOKALIKES].sort());
    },
  );

  it('escolher a bandeira: só as parecidas trazem a sigla, também depois da resposta', async () => {
    const user = await renderRound('name-to-flag', LOOKALIKES);
    const options = buttons('Opções de resposta');
    expectTags(options);
    await user.click(options[0]);
    const romania = options.find((b) => countryOf(b).code === 'RO')!;
    expect(romania).toHaveAccessibleName(/^Romênia, da Europa/);
    expect(tagOf(romania)).toBe('EU');
  });

  it('ligar os pares: só as bandeiras parecidas trazem a sigla, e os nomes, não', async () => {
    await renderRound('match-pairs', LOOKALIKES);
    expectTags(buttons('Bandeiras'));
    for (const name of buttons('Países')) expect(tagOf(name)).toBeUndefined();
  });
});
