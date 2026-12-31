import { getCountries, getCountry } from '@countries/countries';
import { type ConfigStorage, EASY_CODES, seededRng } from '@countries/game-kit';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { QuizConfig } from './config';
import { CONFIG_STORAGE_KEY } from './config-storage';
import { FlagQuizGame } from './FlagQuizGame';

const catalog = getCountries();

/** Guarda uma configuração, que por padrão só tem perguntas "Escolher o país". */
function memoryStorage(initial?: Partial<QuizConfig>) {
  const data = new Map<string, string>();
  const config = { version: 3, questionTypes: ['flag-to-name'], ...initial };
  data.set(CONFIG_STORAGE_KEY, JSON.stringify(config));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const sizeRadio = (name: string) =>
  within(screen.getByRole('group', { name: 'Tamanho da rodada' })).getByRole('radio', { name });
/** Nada guardado: vale a configuração padrão, com todos os tipos de pergunta. */
function emptyStorage() {
  const storage = memoryStorage();
  storage.data.clear();
  return storage;
}

/** Armazenamento bloqueado: toda operação lança. */
const brokenStorage: ConfigStorage = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
};

function stored(storage: ReturnType<typeof memoryStorage>) {
  return JSON.parse(storage.data.get(CONFIG_STORAGE_KEY) ?? 'null');
}

/** Renderiza o jogo na tela de configuração. */
async function renderSetup(seed = 1, storage: ConfigStorage = memoryStorage()) {
  const user = userEvent.setup();
  render(<FlagQuizGame catalog={catalog} rng={seededRng(seed)} storage={storage} />);
  await screen.findByRole('button', { name: 'Começar' });
  return user;
}

/** Renderiza o jogo e começa uma rodada com a configuração padrão. */
async function renderGame(seed = 1) {
  const user = await renderSetup(seed);
  await user.click(screen.getByRole('button', { name: 'Começar' }));
  return user;
}

/** Nome correto da bandeira exibida, a partir do src da imagem. */
function correctName(): string {
  const src = screen.getByRole('img', { name: /^Bandeira a identificar/ }).getAttribute('src')!;
  const code = src.replace('/flags/', '').replace('.svg', '');
  return getCountry(code)!.name;
}

function options() {
  return within(screen.getByRole('group', { name: 'Opções de resposta' })).getAllByRole('button');
}

function correctOption() {
  return options().find((b) => b.textContent?.includes(correctName()))!;
}

function wrongOption() {
  return options().find((b) => !b.textContent?.includes(correctName()))!;
}

function progress() {
  return screen.getByRole('progressbar', { name: 'Progresso da rodada' });
}

/** Estado de cada marca do progresso; vazio quando ele é uma barra contínua. */
function marks() {
  return [...progress().querySelectorAll<HTMLElement>('[data-mark]')].map((m) => m.dataset['mark']);
}

const stamp = () => screen.queryByText(/^Visto (concedido|negado)/);

describe('FlagQuizGame', () => {
  it('mostra a pergunta, a bandeira com alt genérico e 4 opções', async () => {
    await renderGame();
    expect(
      screen.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeInTheDocument();
    const img = screen.getByRole('img', { name: /^Bandeira a identificar/ });
    expect(img.getAttribute('alt')).not.toContain(correctName());
    expect(options()).toHaveLength(4);
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
    expect(progress()).toHaveAttribute('aria-valuemax', '10');
  });

  it('acerto: destaca em verde, mostra feedback positivo e bloqueia as opções', async () => {
    const user = await renderGame();
    const option = correctOption();
    await user.click(option);

    expect(option.className).toContain('[--ticket-fill:var(--color-success-soft)]');
    expect(screen.getByRole('status')).toHaveTextContent('Mandou bem!');
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument();
    for (const b of options()) expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
  });

  it('erro: marca a escolha em vermelho, anima a correta e informa a resposta', async () => {
    const user = await renderGame();
    const name = correctName();
    const wrong = wrongOption();
    await user.click(wrong);

    expect(wrong.className).toContain('[--ticket-fill:var(--color-danger-soft)]');
    expect(wrong.className).toContain('motion-safe:animate-shake');
    const right = options().find((b) => b.textContent?.includes(name))!;
    expect(right.className).toContain('motion-safe:animate-bounce-reveal');
    expect(right).toHaveAccessibleName(new RegExp(`resposta correta`));
    expect(screen.getByRole('status')).toHaveTextContent(`Resposta correta: ${name}`);
    for (const b of options()) expect(b).toHaveAttribute('aria-disabled', 'true');
  });

  it('não aceita uma segunda escolha na mesma pergunta', async () => {
    const user = await renderGame();
    const wrong = wrongOption();
    const right = correctOption();
    await user.click(wrong);
    await user.click(right);
    // A correta continua só "revelada", não vira a escolha do usuário.
    expect(right).toHaveAccessibleName(/\(resposta correta\)$/);
    expect(wrong).toHaveAccessibleName(/sua resposta, incorreta/);
    expect(screen.getByRole('status')).toHaveTextContent('Não foi dessa vez');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
  });

  it('"Continuar" leva à próxima pergunta sem opção selecionada', async () => {
    const user = await renderGame();
    const first = screen.getByRole('img').getAttribute('src');
    await user.click(correctOption());
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('img').getAttribute('src')).not.toBe(first);
    for (const b of options()) expect(b).not.toHaveAttribute('aria-disabled');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('teclado: tecla 2 escolhe a segunda opção e Enter continua', async () => {
    const user = await renderGame();
    const second = options()[1];
    await user.keyboard('2');
    expect(second).toHaveAttribute('aria-disabled', 'true');
    expect(second).toHaveAccessibleName(/sua resposta/);

    // O foco vai para "Continuar"; Enter aciona o botão uma única vez.
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
    expect(options()[0]).not.toHaveAttribute('aria-disabled');
  });

  it('teclado: Enter continua mesmo com o foco fora do botão', async () => {
    const user = await renderGame();
    await user.keyboard('1');
    act(() => (document.activeElement as HTMLElement).blur());
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(options()[0]).not.toHaveAttribute('aria-disabled');
  });

  it('ao fim de 10 perguntas mostra o resultado, os erros e permite jogar de novo', async () => {
    const user = await renderGame(5);
    const missed: string[] = [];
    for (let i = 0; i < 10; i++) {
      if (i % 3 === 0) {
        missed.push(correctName());
        await user.click(wrongOption());
      } else {
        await user.click(correctOption());
      }
      expect(progress()).toHaveAttribute('aria-valuenow', String(i + 1));
      await user.click(screen.getByRole('button', { name: 'Continuar' }));
    }

    expect(screen.getByText(/de 10 acertos/)).toHaveTextContent('6 de 10 acertos');
    expect(screen.getByRole('heading', { name: /^Resultado da rodada/ })).toHaveFocus();
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual(missed);

    expect(screen.getByRole('button', { name: 'Mudar configuração' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', '/');

    await user.click(screen.getByRole('button', { name: 'Jogar novamente' }));
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
    expect(options()).toHaveLength(4);
  });

  it('antes de responder, a tela só mostra o nome do país nas opções', async () => {
    await renderGame();
    const name = correctName();
    expect(stamp()).not.toBeInTheDocument();
    const outside = document.body.cloneNode(true) as HTMLElement;
    outside.querySelector('[role="group"]')?.remove();
    expect(outside.innerHTML.toUpperCase()).not.toContain(name.toUpperCase());
  });

  it('acerto: carimba "Visto concedido" com o país e tira o carimbo ao continuar', async () => {
    const user = await renderGame();
    const name = correctName();
    await user.click(correctOption());
    expect(stamp()).toHaveTextContent(`Visto concedido${name}`);
    expect(stamp()).toHaveAttribute('aria-hidden', 'true');

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(stamp()).not.toBeInTheDocument();
  });

  it('erro: carimba "Visto negado" com o país correto e tira o carimbo ao continuar', async () => {
    const user = await renderGame();
    const name = correctName();
    await user.click(wrongOption());
    expect(stamp()).toHaveTextContent(`Visto negado${name}`);

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(stamp()).not.toBeInTheDocument();
  });

  it('progresso: uma marca por pergunta e a posição da atual', async () => {
    const user = await renderGame();
    const pending = (count: number) => Array<string>(count).fill('pending');
    expect(marks()).toEqual(['current', ...pending(9)]);
    expect(screen.getByText('1 de 10')).toHaveTextContent('Pergunta 1 de 10');

    await user.click(correctOption());
    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    await user.click(wrongOption());
    // Durante o feedback, a pergunta seguinte ainda não ganha destaque.
    expect(marks()).toEqual(['correct', 'wrong', ...pending(8)]);
    expect(screen.getByText('2 de 10')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(marks()).toEqual(['correct', 'wrong', 'current', ...pending(7)]);
    expect(screen.getByText('3 de 10')).toBeInTheDocument();
  });

  it('progresso com mais de 10 perguntas: barra contínua e a posição ao lado', async () => {
    const user = await renderSetup(1, memoryStorage({ size: 20 }));
    await user.click(screen.getByRole('button', { name: 'Começar' }));
    await user.click(correctOption());
    expect(marks()).toEqual([]);
    expect(progress()).toHaveAttribute('aria-valuetext', '1 de 20');
    expect(screen.getByText('1 de 20')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText('2 de 20')).toBeInTheDocument();
  });

  describe('rodada infinita', () => {
    const four = catalog.slice(0, 4).map((c) => c.code);
    const small: Partial<QuizConfig> = {
      size: 'endless',
      excluded: catalog.map((c) => c.code).filter((c) => !four.includes(c)),
    };
    const finish = () => screen.getByRole('button', { name: 'Encerrar' });
    const next = () => screen.getByRole('button', { name: 'Continuar' });

    async function renderEndless(config: Partial<QuizConfig> = {}) {
      const user = await renderSetup(1, memoryStorage({ size: 'endless', ...config }));
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      return user;
    }

    it('passa do tamanho do conjunto, só com ele, mesmo errando', async () => {
      const user = await renderEndless(small);
      const names = new Set(catalog.slice(0, 4).map((c) => c.name));
      for (let i = 1; i <= 9; i++) {
        expect(screen.getByText(`Pergunta ${i}`)).toBeInTheDocument();
        expect(names).toContain(correctName());
        await user.click(i % 2 ? wrongOption() : correctOption());
        // Os dois caminhos de "Continuar": o botão e o Enter fora dele.
        if (i % 3 === 0) {
          act(() => (document.activeElement as HTMLElement).blur());
          await user.keyboard('{Enter}');
        } else await user.click(next());
      }
      await user.click(finish());
      expect(screen.getByText(/de 9 acertos/)).toHaveTextContent('4 de 9 acertos');
    });

    it('o placar substitui o progresso e conta o acerto já no feedback', async () => {
      const user = await renderEndless();
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
      expect(screen.getByText('0 acertos')).toBeInTheDocument();
      await user.click(correctOption());
      expect(screen.getByText('1 acerto')).toBeInTheDocument();
      expect(screen.getByText('Pergunta 1')).toBeInTheDocument();
      await user.click(next());
      await user.click(correctOption());
      expect(screen.getByText('2 acertos')).toBeInTheDocument();
      expect(document.body).not.toHaveTextContent(/Pergunta \d+ de/);
    });

    it('"Encerrar" fica indisponível até a primeira resposta', async () => {
      const user = await renderEndless();
      expect(finish()).toHaveAttribute('aria-disabled', 'true');
      await user.click(finish());
      expect(options()).toHaveLength(4);
      await user.click(correctOption());
      expect(finish()).not.toHaveAttribute('aria-disabled');
    });

    it('encerrar com o feedback na tela: conta a pergunta, sem confirmar', async () => {
      const user = await renderEndless();
      const name = correctName();
      await user.click(wrongOption());
      await user.click(finish());
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(screen.getByText(/de 1 acertos/)).toHaveTextContent('0 de 1 acertos');
      expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([name]);
      expect(screen.getByRole('heading', { name: /^Resultado da rodada/ })).toHaveFocus();
    });

    it('encerrar no meio da pergunta não a conta, e jogar de novo zera o placar', async () => {
      const user = await renderEndless();
      await user.click(correctOption());
      await user.click(next());
      await user.click(finish());
      expect(screen.getByText(/de 1 acertos/)).toHaveTextContent('1 de 1 acertos');
      expect(screen.queryAllByRole('listitem')).toHaveLength(0);

      await user.click(screen.getByRole('button', { name: 'Jogar novamente' }));
      expect(screen.getByText('Pergunta 1')).toBeInTheDocument();
      expect(screen.getByText('0 acertos')).toBeInTheDocument();
      expect(finish()).toHaveAttribute('aria-disabled', 'true');
    });

    it('as rodadas com tamanho não têm "Encerrar"', async () => {
      const user = await renderGame();
      await user.click(correctOption());
      expect(screen.queryByRole('button', { name: 'Encerrar' })).not.toBeInTheDocument();
      expect(progress()).toBeInTheDocument();
    });
  });

  describe('sair e trocar de tela', () => {
    const exitButton = () => screen.getByRole('button', { name: 'Sair da rodada' });
    const dialog = () => screen.queryByRole('alertdialog', { name: 'Abandonar a rodada?' });

    async function renderWithNavigate(startAt: 'setup' | 'round') {
      const navigate = vi.fn();
      const user = userEvent.setup();
      render(
        <FlagQuizGame
          catalog={catalog}
          rng={seededRng(1)}
          storage={memoryStorage({ size: 5 })}
          startAt={startAt}
          exitHref="/inicio"
          navigate={navigate}
        />,
      );
      await screen.findByRole('heading', { level: 1 });
      return { user, navigate };
    }

    /** O jsdom não tem transições: simula uma, que termina ao chamar `finish`. */
    function fakeTransition() {
      let finish: () => void = () => undefined;
      const finished = new Promise<void>((resolve) => (finish = resolve));
      Element.prototype.getAnimations = () => [{ finished } as unknown as Animation];
      return () => act(async () => finish());
    }
    afterEach(() => {
      delete (Element.prototype as Partial<Element>).getAnimations;
    });

    it('rodada em andamento: pede confirmação, e continuar mantém a rodada', async () => {
      const { user, navigate } = await renderWithNavigate('round');
      await user.click(correctOption());
      await user.click(exitButton());
      expect(dialog()).toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();

      await user.click(screen.getByRole('button', { name: 'Continuar jogando' }));
      expect(dialog()).not.toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
      expect(progress()).toHaveAttribute('aria-valuenow', '1');
    });

    it('com a janela aberta, os atalhos da rodada não respondem', async () => {
      const { user } = await renderWithNavigate('round');
      await user.click(exitButton());
      await user.keyboard('1');
      expect(progress()).toHaveAttribute('aria-valuenow', '0');
      await user.click(screen.getByRole('button', { name: 'Continuar jogando' }));
      await user.keyboard('1');
      expect(progress()).toHaveAttribute('aria-valuenow', '1');
    });

    it('abandonar: só sai quando a folha termina de descer', async () => {
      const { user, navigate } = await renderWithNavigate('round');
      const finish = fakeTransition();
      await user.click(exitButton());
      await user.click(screen.getByRole('button', { name: 'Abandonar rodada' }));
      expect(dialog()).not.toBeInTheDocument();
      expect(navigate).not.toHaveBeenCalled();
      await finish();
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/inicio');
    });

    it('"Começar": a pergunta só aparece quando a configuração termina de descer', async () => {
      const { user } = await renderWithNavigate('setup');
      const finish = fakeTransition();
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(screen.getByText('Configure sua rodada')).toBeInTheDocument();
      await finish();
      expect(screen.queryByText('Configure sua rodada')).not.toBeInTheDocument();
      expect(options()).toHaveLength(4);
    });

    it('avisa a tela aberta por "Começar" e por "Mudar configuração"', async () => {
      const onScreenChange = vi.fn();
      const user = userEvent.setup();
      render(
        <FlagQuizGame
          catalog={catalog}
          rng={seededRng(1)}
          storage={memoryStorage({ size: 5 })}
          onScreenChange={onScreenChange}
        />,
      );
      const start = await screen.findByRole('button', { name: 'Começar' });
      expect(onScreenChange).not.toHaveBeenCalled();
      await user.click(start);
      expect(onScreenChange).toHaveBeenCalledExactlyOnceWith('round');
      for (let i = 0; i < 5; i++) {
        await user.click(correctOption());
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      await user.click(screen.getByRole('button', { name: 'Mudar configuração' }));
      expect(onScreenChange).toHaveBeenCalledTimes(2);
      expect(onScreenChange).toHaveBeenLastCalledWith('setup');
    });

    it('configuração e resultado saem sem confirmação', async () => {
      const { user, navigate } = await renderWithNavigate('setup');
      await user.click(screen.getByRole('link', { name: 'Sair do jogo' }));
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/inicio');
      cleanup();

      const result = await renderWithNavigate('round');
      for (let i = 0; i < 5; i++) {
        await result.user.click(correctOption());
        await result.user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      await result.user.click(screen.getByRole('link', { name: 'Sair da rodada' }));
      expect(result.navigate).toHaveBeenCalledExactlyOnceWith('/inicio');
    });

    it('reabre a folha quando o navegador restaura a página depois de sair', async () => {
      const { user } = await renderWithNavigate('setup');
      await user.click(screen.getByRole('link', { name: 'Sair do jogo' }));
      const sheet = () => document.querySelector('[data-game-sheet]');
      expect(sheet()).toHaveAttribute('inert');
      const restored = Object.assign(new Event('pageshow'), { persisted: true });
      act(() => void window.dispatchEvent(restored));
      expect(sheet()).not.toHaveAttribute('inert');
    });
  });

  describe('configuração', () => {
    it('abre na configuração, sem nenhuma pergunta', async () => {
      await renderSetup();
      expect(screen.getByRole('heading', { name: 'Configure sua rodada' })).toBeInTheDocument();
      expect(screen.queryByRole('group', { name: 'Opções de resposta' })).not.toBeInTheDocument();
    });

    it('"Começar" mostra a primeira pergunta e salva a configuração', async () => {
      const storage = memoryStorage();
      const user = await renderSetup(1, storage);
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(options()).toHaveLength(4);
      expect(progress()).toHaveAttribute('aria-valuenow', '0');
      expect(screen.getByRole('heading', { name: 'Qual é o país desta bandeira?' })).toHaveFocus();
      expect(stored(storage)).toEqual({
        version: 4,
        difficulty: 'custom',
        custom: {
          questionTypes: ['flag-to-name'],
          regions: ['África', 'Américas', 'Ásia', 'Europa', 'Oceania', 'Antártida'],
          sovereignOnly: false,
          excluded: [],
          size: 10,
          maxAttempts: 3,
        },
      });
    });

    it('começar num nível guarda a dificuldade sem perder os ajustes', async () => {
      const storage = memoryStorage({ regions: ['Europa'] });
      const user = await renderSetup(1, storage);
      expect(screen.getByRole('radio', { name: 'Customizado' })).toBeChecked();
      await user.click(screen.getByRole('radio', { name: 'Difícil' }));
      expect(stored(storage).version).toBe(3);
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(stored(storage)).toMatchObject({
        version: 4,
        difficulty: 'hard',
        custom: { regions: ['Europa'] },
      });
    });

    it('mudar a configuração sem começar não grava nada', async () => {
      const storage = emptyStorage();
      const user = await renderSetup(1, storage);
      await user.click(sizeRadio('5'));
      expect(storage.data.size).toBe(0);
    });

    it('rodada de 5: o progresso mostra 2 de 5 e o resultado "N de 5 acertos"', async () => {
      const user = await renderSetup(3);
      await user.click(sizeRadio('5'));
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(progress()).toHaveAttribute('aria-valuemax', '5');
      for (let i = 0; i < 5; i++) {
        await user.click(i === 0 ? wrongOption() : correctOption());
        if (i === 1) {
          expect(progress()).toHaveAttribute('aria-valuenow', '2');
          expect(progress()).toHaveAttribute('aria-valuemax', '5');
        }
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      expect(screen.getByText(/de 5 acertos/)).toHaveTextContent('4 de 5 acertos');
    });

    it('a rodada usa só bandeiras do conjunto, inclusive nas opções', async () => {
      const storage = memoryStorage({ regions: ['Europa'], size: 5 });
      const user = await renderSetup(4, storage);
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      const europe = new Set(catalog.filter((c) => c.region === 'Europa').map((c) => c.name));
      for (let i = 0; i < 5; i++) {
        for (const b of options()) {
          expect(europe.has(b.textContent?.replace(/^\d/, '') ?? '')).toBe(true);
        }
        await user.click(correctOption());
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      expect(screen.getByText(/de 5 acertos/)).toHaveTextContent('5 de 5 acertos');
    });

    it('a configuração guardada volta preenchida', async () => {
      const storage = memoryStorage({
        regions: ['Ásia'],
        sovereignOnly: false,
        excluded: ['JP'],
        size: 20,
      });
      const user = await renderSetup(1, storage);
      await user.click(screen.getByRole('button', { name: 'Configurações avançadas' }));
      const continents = within(screen.getByRole('group', { name: 'Continentes' }));
      const checked = continents
        .getAllByRole('checkbox')
        .filter((c) => (c as HTMLInputElement).checked);
      expect(checked).toHaveLength(1);
      expect(checked[0]).toHaveAccessibleName(/^Ásia/);
      expect(sizeRadio('20')).toBeChecked();
      await user.click(screen.getByRole('button', { name: /^Escolher bandeiras/ }));
      expect(
        within(screen.getByRole('group', { name: 'Bandeiras' })).getByRole('checkbox', {
          name: 'Japão',
        }),
      ).not.toBeChecked();
    });

    it('"Mudar configuração" volta à configuração preenchida', async () => {
      const storage = memoryStorage({ regions: ['Oceania'], size: 5 });
      const user = await renderSetup(2, storage);
      await user.click(screen.getByRole('button', { name: 'Configurações avançadas' }));
      await user.click(screen.getByRole('switch', { name: 'Só países soberanos' }));
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      for (let i = 0; i < 5; i++) {
        await user.click(correctOption());
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      await user.click(screen.getByRole('button', { name: 'Mudar configuração' }));

      expect(screen.getByRole('heading', { name: 'Configure sua rodada' })).toHaveFocus();
      await user.click(screen.getByRole('button', { name: 'Configurações avançadas' }));
      expect(screen.getByRole('switch', { name: 'Só países soberanos' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      expect(sizeRadio('5')).toBeChecked();
      expect(screen.getByText(/bandeiras selecionadas/).closest('[aria-live]')).toHaveTextContent(
        '14 bandeiras selecionadas Rodada de 5 perguntas',
      );
    });

    it('armazenamento que lança não quebra: abre no padrão e a rodada começa', async () => {
      const user = await renderSetup(1, brokenStorage);
      expect(screen.getByText(/bandeiras selecionadas/).closest('[aria-live]')).toHaveTextContent(
        '57 bandeiras selecionadas Rodada de 10 perguntas',
      );
      expect(screen.getByRole('radio', { name: 'Fácil' })).toBeChecked();
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(progress()).toHaveAttribute('aria-valuemax', '10');
    });

    it('sem prop storage usa o localStorage do navegador', async () => {
      window.localStorage.clear();
      const user = userEvent.setup();
      render(<FlagQuizGame catalog={catalog} rng={seededRng(1)} />);
      await user.click(await screen.findByRole('radio', { name: 'Infinita' }));
      await user.click(screen.getByRole('button', { name: 'Começar' }));
      expect(JSON.parse(window.localStorage.getItem(CONFIG_STORAGE_KEY) ?? '{}').custom.size).toBe(
        'endless',
      );
      window.localStorage.clear();
    });
  });

  describe('bandeiras parecidas', () => {
    const few = catalog.filter((c) => ['AU', 'NZ', 'RO', 'TD', 'BR', 'JP'].includes(c.code));
    const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1);

    /** Países da pergunta na tela, pelos nomes ou pelas bandeiras; "Escrever o nome" só tem um. */
    function shown(): string[] {
      const group =
        screen.queryByRole('group', { name: 'Países' }) ??
        screen.queryByRole('group', { name: 'Opções de resposta' });
      if (!group) return [];
      return within(group)
        .getAllByRole('button')
        .map((button) => {
          const src = button.querySelector('img')?.getAttribute('src');
          return few.find((c) =>
            src
              ? src === `/flags/${c.code.toLowerCase()}.svg`
              : button.textContent?.includes(c.name),
          )!.code;
        });
    }

    /** Primeira pergunta de várias rodadas, com a gravação dada. */
    async function firstQuestions(settings: object) {
      const storage = emptyStorage();
      storage.setItem(CONFIG_STORAGE_KEY, JSON.stringify({ version: 4, ...settings }));
      const questions: string[][] = [];
      for (const seed of SEEDS) {
        render(
          <FlagQuizGame catalog={few} rng={seededRng(seed)} storage={storage} startAt="round" />,
        );
        await screen.findByRole('progressbar');
        questions.push(shown());
        cleanup();
      }
      return questions;
    }
    const mixes = (questions: string[][], a: string, b: string) =>
      questions.some((codes) => codes.includes(a) && codes.includes(b));

    it('no difícil, só as quase idênticas são separadas', async () => {
      const questions = await firstQuestions({ difficulty: 'hard', custom: null });
      expect(mixes(questions, 'AU', 'NZ')).toBe(true);
      expect(mixes(questions, 'RO', 'TD')).toBe(false);
    });

    it.each([
      ['médio', { difficulty: 'medium', custom: null }],
      ['customizado', { difficulty: 'custom', custom: {} }],
    ])('no %s, os dois graus são separados', async (_, settings) => {
      const questions = await firstQuestions(settings);
      expect(questions.some((codes) => codes.includes('AU'))).toBe(true);
      expect(mixes(questions, 'AU', 'NZ')).toBe(false);
      expect(mixes(questions, 'RO', 'TD')).toBe(false);
    });

    it('na rodada infinita, continuam separadas nas perguntas sorteadas depois', async () => {
      const user = userEvent.setup();
      render(
        <FlagQuizGame
          catalog={few}
          rng={seededRng(1)}
          storage={memoryStorage({ size: 'endless' })}
          startAt="round"
        />,
      );
      await screen.findByText('Pergunta 1');
      const questions: string[][] = [];
      for (let i = 0; i < 15; i++) {
        questions.push(shown());
        await user.click(options()[0]);
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      expect(questions.every((codes) => codes.length === 4)).toBe(true);
      expect(mixes(questions, 'AU', 'NZ')).toBe(false);
      expect(mixes(questions, 'RO', 'TD')).toBe(false);
    });
  });

  describe('início direto (startAt="round")', () => {
    function renderRound(storage: ConfigStorage) {
      render(
        <FlagQuizGame
          catalog={catalog}
          rng={seededRng(1)}
          storage={storage}
          startAt="round"
          exitHref="/"
        />,
      );
    }

    it('começa a rodada com a configuração guardada, sem passar pela configuração', async () => {
      const user = userEvent.setup();
      renderRound(memoryStorage({ regions: ['Europa'], size: 5 }));
      expect(await screen.findByRole('group', { name: 'Opções de resposta' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Começar' })).not.toBeInTheDocument();
      expect(progress()).toHaveAttribute('aria-valuemax', '5');
      const europe = new Set(catalog.filter((c) => c.region === 'Europa').map((c) => c.name));
      for (let i = 0; i < 5; i++) {
        for (const b of options()) {
          expect(europe.has(b.textContent?.replace(/^\d/, '') ?? '')).toBe(true);
        }
        await user.click(correctOption());
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
      expect(screen.getByText(/de 5 acertos/)).toHaveTextContent('5 de 5 acertos');

      await user.click(screen.getByRole('button', { name: 'Mudar configuração' }));
      expect(sizeRadio('5')).toBeChecked();
    });

    it('sem nada guardado, usa a configuração padrão e não grava', async () => {
      const storage = emptyStorage();
      renderRound(storage);
      expect(await screen.findByText('1 de 10')).toBeInTheDocument();
      expect(progress()).toHaveAttribute('aria-valuemax', '10');
      expect(storage.data.size).toBe(0);
    });

    it('sem nada guardado, a rodada é do nível fácil', async () => {
      const user = userEvent.setup();
      const storage = emptyStorage();
      storage.data.set(CONFIG_STORAGE_KEY, 'corrompido');
      renderRound(storage);
      const easy = new Set(EASY_CODES.map((code) => getCountry(code)?.name));
      for (let i = 0; i < 10; i++) {
        await screen.findByText(`${i + 1} de 10`);
        for (const img of document.querySelectorAll('main img')) {
          const code = img.getAttribute('src')?.replace('/flags/', '').replace('.svg', '') ?? '';
          expect(easy.has(getCountry(code)?.name)).toBe(true);
        }
        const giveUp = screen.queryByRole('button', { name: 'Não sei' });
        const answers = screen.queryByRole('group', { name: 'Opções de resposta' });
        if (giveUp) await user.click(giveUp);
        else if (answers) await user.click(within(answers).getAllByRole('button')[0]);
        else break; // Ligar os pares: basta ter conferido as bandeiras.
        await user.click(screen.getByRole('button', { name: 'Continuar' }));
      }
    });

    it('armazenamento que lança: a rodada começa com a configuração padrão', async () => {
      renderRound(brokenStorage);
      expect(await screen.findByText('1 de 10')).toBeInTheDocument();
      expect(progress()).toHaveAttribute('aria-valuemax', '10');
    });

    it('leva o foco ao título da pergunta', async () => {
      renderRound(memoryStorage());
      expect(
        await screen.findByRole('heading', { name: 'Qual é o país desta bandeira?' }),
      ).toHaveFocus();
    });

    it('configuração guardada insuficiente: abre a configuração com a mensagem', async () => {
      renderRound(memoryStorage({ regions: ['Antártida'] }));
      expect(await screen.findByRole('button', { name: 'Começar' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(screen.getByText('Selecione pelo menos 4 bandeiras para começar')).toBeInTheDocument();
      expect(screen.queryByRole('group', { name: 'Opções de resposta' })).not.toBeInTheDocument();
    });
  });
});
