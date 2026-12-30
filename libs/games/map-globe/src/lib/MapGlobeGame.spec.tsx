import { getCountries, getCountry } from '@countries/countries';
import { type ConfigStorage, seededRng } from '@countries/game-kit';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect, useImperativeHandle } from 'react';
import { CONFIG_STORAGE_KEY, DEFAULT_CONFIG, type MapConfig } from './config';
import type { GlobeProps } from './Globe';
import { MapGlobeGame, type MapGlobeGameProps } from './MapGlobeGame';

const globe = vi.hoisted(() => ({
  ready: true,
  flyTo: vi.fn(),
  uncover: vi.fn(),
  resetZoom: vi.fn(),
}));

/** Globo sem WebGL: um botão por país do conjunto, mais um território fora do catálogo. */
vi.mock('./Globe', () => ({
  Globe({ codes, states, onPick, onReadyChange, ref }: GlobeProps) {
    useEffect(() => onReadyChange?.(globe.ready), [onReadyChange]);
    useImperativeHandle(ref, () => globe);
    return (
      <div data-testid="globe">
        {[...codes, 'PM'].map((code) => (
          <button
            key={code}
            data-code={code}
            data-state={states.get(code)}
            onClick={() =>
              onPick({ code, name: getCountry(code)?.name ?? 'São Pedro' }, performance.now())
            }
          />
        ))}
      </div>
    );
  },
}));

function memoryStorage(custom?: Partial<MapConfig>) {
  const data = new Map<string, string>();
  if (custom)
    data.set(
      CONFIG_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        difficulty: 'custom',
        custom: { ...DEFAULT_CONFIG, ...custom },
      }),
    );
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

/** Só estes 4 países no conjunto. */
const FOUR = ['BR', 'AR', 'BO', 'PY'];
const onlyFour: Partial<MapConfig> = {
  excluded: getCountries()
    .map((c) => c.code)
    .filter((code) => !FOUR.includes(code)),
};

async function renderGame(custom?: Partial<MapConfig>, props: Partial<MapGlobeGameProps> = {}) {
  const user = userEvent.setup();
  render(
    <MapGlobeGame
      catalog={getCountries()}
      rng={seededRng(5)}
      storage={memoryStorage(custom)}
      startAt="round"
      {...props}
    />,
  );
  await screen.findByRole('heading', { level: 1 });
  return user;
}

const area = (code: string) => document.querySelector<HTMLElement>(`[data-code="${code}"]`)!;
const colors = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>('[data-state]')].map((el) => [
      el.dataset['code'],
      el.dataset['state'],
    ]),
  );
const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 });
const asked = () =>
  getCountries().find((c) => title().textContent?.endsWith(`Encontre no globo ${c.name}`))!.code;
const wrong = () => FOUR.find((code) => code !== asked())!;
const result = () => screen.getByRole('region', { name: 'Resultado da resposta' });

type User = ReturnType<typeof userEvent.setup>;
async function answer(user: User, code: string) {
  await user.click(area(code));
  await user.click(button('Confirmar'));
}
/** Responde a pergunta e continua. */
async function play(user: User, right: boolean) {
  if (right) await answer(user, asked());
  else await user.click(button('Não sei'));
  await user.click(button('Continuar'));
}

beforeEach(() => {
  globe.ready = true;
  vi.clearAllMocks();
});

describe('pergunta', () => {
  it('na primeira visita, começa 10 perguntas do nível fácil', async () => {
    await renderGame();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '10');
    expect(document.querySelectorAll('[data-code]')).toHaveLength(57 + 1);
    expect(area('VA')).toBeNull();
    expect(title()).toHaveFocus();
    expect(colors()).toEqual({});
  });

  it('mostra a bandeira e o nome', async () => {
    await renderGame();
    const name = getCountry(asked())!.name;
    expect(screen.getByRole('img', { name: `Bandeira: ${name}` })).toBeInTheDocument();
  });

  it('só a bandeira: nada revela o nome', async () => {
    await renderGame({ ...onlyFour, prompt: 'flag' });
    expect(screen.getByRole('img', { name: 'Bandeira a identificar' })).toBeInTheDocument();
    expect(title()).toHaveTextContent('Encontre no globo o país desta bandeira');
    for (const code of FOUR) expect(document.body).not.toHaveTextContent(getCountry(code)!.name);
  });

  it('só o nome: sem bandeira', async () => {
    await renderGame({ ...onlyFour, prompt: 'name' });
    expect(FOUR).toContain(asked());
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('com o globo carregando, nenhuma resposta é aceita', async () => {
    globe.ready = false;
    const user = await renderGame(onlyFour);
    for (const name of ['Não sei', 'Confirmar']) {
      expect(button(name)).toHaveAttribute('aria-disabled', 'true');
      await user.click(button(name));
    }
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument();
  });
});

describe('selecionar e confirmar', () => {
  it('"Confirmar" só fica disponível com um país selecionado', async () => {
    const user = await renderGame(onlyFour);
    expect(button('Confirmar')).toHaveAttribute('aria-disabled', 'true');
    await user.click(area(wrong()));
    expect(button('Confirmar')).not.toHaveAttribute('aria-disabled');
    expect(colors()).toEqual({ [wrong()]: 'selected' });
  });

  it('a seleção é anunciada sem dizer qual é o país', async () => {
    const user = await renderGame(onlyFour);
    await user.click(area(wrong()));
    expect(screen.getByText('País selecionado. Confirme ou escolha outro.')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(getCountry(wrong())!.name);
  });

  it('um toque duplo só seleciona; outro toque depois confirma', async () => {
    await renderGame(onlyFour);
    const now = vi.spyOn(performance, 'now');
    const code = asked();
    const tap = (time: number) => {
      now.mockReturnValue(time);
      fireEvent.click(area(code));
    };
    tap(1000);
    tap(1200);
    expect(colors()).toEqual({ [code]: 'selected' });
    tap(1600);
    expect(colors()).toEqual({ [code]: 'correct' });
    now.mockRestore();
  });

  it('território fora do catálogo pode ser escolhido por engano', async () => {
    const user = await renderGame(onlyFour);
    await answer(user, 'PM');
    expect(screen.getByText(/^Você escolheu: São Pedro\./)).toBeInTheDocument();
  });
});

describe('resposta', () => {
  it('o erro avisa quantas tentativas restam, e a pergunta continua', async () => {
    const user = await renderGame(onlyFour);
    const code = wrong();
    await answer(user, code);
    expect(
      screen.getByText(`Você escolheu: ${getCountry(code)!.name}. Restam 2 tentativas.`),
    ).toBeInTheDocument();
    expect(colors()).toEqual({ [code]: 'wrong' });
    expect(button('Confirmar')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('acerto: painel positivo com o nome, foco em "Continuar", e o globo não gira', async () => {
    const user = await renderGame(onlyFour);
    const code = asked();
    await answer(user, code);
    expect(result()).toHaveTextContent(`Você encontrou: ${getCountry(code)!.name}.`);
    expect(button('Continuar')).toHaveFocus();
    expect(globe.uncover).toHaveBeenCalledWith(code, 0);
    expect(globe.flyTo).not.toHaveBeenCalled();
  });

  it('erro na última tentativa: gira até o país certo', async () => {
    const user = await renderGame({ ...onlyFour, maxAttempts: 1 });
    const [right, picked] = [asked(), wrong()];
    await answer(user, picked);
    expect(result()).toHaveTextContent(
      `Você escolheu: ${getCountry(picked)!.name}. O certo é: ${getCountry(right)!.name}.`,
    );
    expect(globe.flyTo).toHaveBeenCalledWith(right, 0);
    expect(colors()).toEqual({ [picked]: 'wrong', [right]: 'correct' });
  });

  it('"Continuar" limpa as cores e volta ao globo inteiro', async () => {
    const user = await renderGame(onlyFour);
    await play(user, false);
    expect(colors()).toEqual({});
    expect(globe.resetZoom).toHaveBeenCalledOnce();
    expect(title()).toHaveFocus();
    expect(screen.getByText('2 de 4')).toBeInTheDocument();
  });
});

describe('fim da rodada', () => {
  it('mostra os acertos e os errados, com o foco no título', async () => {
    const user = await renderGame(onlyFour);
    const missed = getCountry(asked())!.name;
    for (const right of [false, true, true, true]) await play(user, right);
    expect(await screen.findByText(/de 4 acertos/)).toHaveTextContent('3 de 4 acertos');
    expect(title()).toHaveTextContent('Resultado da rodada de países no mapa');
    expect(title()).toHaveFocus();
    const review = screen.getByRole('list');
    expect(
      within(review)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([missed]);
    expect(screen.queryByTestId('globe')).not.toBeInTheDocument();
  });

  it('"Jogar novamente" começa outra rodada; "Mudar configuração" abre a configuração', async () => {
    const onScreenChange = vi.fn();
    const user = await renderGame(onlyFour, { onScreenChange });
    for (let i = 0; i < 4; i++) await play(user, true);
    await user.click(await screen.findByRole('button', { name: 'Jogar novamente' }));
    expect(await screen.findByText('1 de 4')).toBeInTheDocument();
    for (let i = 0; i < 4; i++) await play(user, true);
    await user.click(await screen.findByRole('button', { name: 'Mudar configuração' }));
    expect(await screen.findByRole('heading', { name: 'Configure sua rodada' })).toHaveFocus();
    expect(screen.getByText(/países selecionados/)).toHaveTextContent('4 países selecionados');
    expect(onScreenChange.mock.calls).toEqual([['setup']]);
  });

  it('"Voltar ao início" sai do jogo', async () => {
    const navigate = vi.fn();
    const user = await renderGame(onlyFour, { navigate });
    for (let i = 0; i < 4; i++) await play(user, true);
    await user.click(await screen.findByRole('link', { name: 'Voltar ao início' }));
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/'));
  });
});

describe('rodada infinita', () => {
  it('passa do tamanho do conjunto, sem repetir os 2 últimos, e "Encerrar" conta as respondidas', async () => {
    const user = await renderGame({ ...onlyFour, size: 'endless' });
    expect(button('Encerrar')).toHaveAttribute('aria-disabled', 'true');
    const seen: string[] = [];
    for (let i = 0; i < 11; i++) {
      expect(seen.slice(-2)).not.toContain(asked());
      seen.push(asked());
      await play(user, i > 0);
    }
    expect(screen.getByText('Pergunta 12')).toBeInTheDocument();
    expect(screen.getByText('10 acertos')).toBeInTheDocument();
    await user.click(button('Encerrar'));
    expect(await screen.findByText(/de 11 acertos/)).toHaveTextContent('10 de 11 acertos');
  });
});

describe('sair', () => {
  it('pede confirmação; cancelar volta à mesma pergunta', async () => {
    const navigate = vi.fn();
    const user = await renderGame(onlyFour, { navigate });
    const [question, canvas] = [title().textContent, screen.getByTestId('globe')];
    await user.click(button('Sair da rodada'));
    await user.click(button('Continuar jogando'));
    expect(title().textContent).toBe(question);
    expect(screen.getByTestId('globe')).toBe(canvas);
    await user.click(button('Sair da rodada'));
    await user.click(button('Abandonar rodada'));
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/'));
  });
});

describe('configuração', () => {
  it('"Começar" guarda a escolha e abre a rodada', async () => {
    const storage = memoryStorage();
    const onScreenChange = vi.fn();
    const user = await renderGame(undefined, { startAt: 'setup', storage, onScreenChange });
    await user.click(screen.getByRole('radio', { name: 'Difícil' }));
    expect(storage.data.size).toBe(0);
    await user.click(button('Começar'));
    await screen.findByTestId('globe');
    expect(JSON.parse(storage.data.get(CONFIG_STORAGE_KEY)!)).toEqual({
      version: 1,
      difficulty: 'hard',
      custom: null,
    });
    expect(onScreenChange).toHaveBeenCalledWith('round');
  });

  it('com menos de 4 países guardados, abre a configuração no lugar da rodada', async () => {
    await renderGame({ regions: ['Antártida'] });
    expect(screen.getByText('Selecione pelo menos 4 países para começar')).toBeInTheDocument();
  });

  it('com o armazenamento bloqueado, joga no fácil', async () => {
    const fail = () => {
      throw new Error('SecurityError');
    };
    const storage: ConfigStorage = { getItem: fail, setItem: fail };
    const user = await renderGame(undefined, { startAt: 'setup', storage });
    expect(screen.getByRole('radio', { name: 'Fácil' })).toBeChecked();
    await user.click(button('Começar'));
    await act(async () => undefined);
    expect(await screen.findByTestId('globe')).toBeInTheDocument();
  });
});
