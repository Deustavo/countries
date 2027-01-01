import { getCountry } from '@countries/countries';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useImperativeHandle, useState } from 'react';
import type { GlobeProps } from '../Globe';
import { CONFIRM_DELAY } from '../round-state';
import { countryOf, playingView } from './fake-api';
import { MapOnlineQuestion, type MapOnlineQuestionProps } from './MapOnlineQuestion';
import { applyLocally } from './optimistic';
import type { MapAction, MapCurrentQuestion, MapOwnProgress } from './protocol';

const globe = vi.hoisted(() => ({
  time: 0,
  flyTo: vi.fn(),
  uncover: vi.fn(),
  resetZoom: vi.fn(),
}));

/** Globo sem WebGL: um botão por país do conjunto, mais um território fora do catálogo (PM). */
vi.mock('../Globe', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../Globe')>()),
  Globe({ codes, states, onPick, onReadyChange, ref }: GlobeProps) {
    useEffect(() => onReadyChange?.(true), [onReadyChange]);
    useImperativeHandle(ref, () => globe);
    return (
      <div data-testid="globe">
        {[...codes, 'PM'].map((code) => (
          <button
            key={code}
            data-code={code}
            data-state={states.get(code)}
            onClick={() => onPick({ code, name: WORLD_NAMES[code] ?? code }, globe.time)}
          />
        ))}
      </div>
    );
  },
}));

/** Nomes do mapa falso (`world.json`); o do território só existe nele. */
const WORLD_NAMES: Record<string, string> = {
  PE: 'Peru',
  CL: 'Chile',
  BO: 'Bolívia',
  AR: 'Argentina',
  PM: 'São Pedro e Miquelão',
};
const CODES = ['PE', 'CL', 'BO', 'AR'];
const peru = countryOf('PE');

/**
 * A pergunta ligada a uma partida de mentira: as ações passam pelo `applyLocally` (como no
 * `MatchClient`) e ficam em `actions`; `serverPoints` faz as vezes da resposta da API.
 */
function Harness({
  initial,
  onAction,
  ...props
}: Partial<MapOnlineQuestionProps> & {
  initial: MapOwnProgress;
  onAction: (action: MapAction) => void;
}) {
  const [you, setYou] = useState(initial);
  harness.setYou = setYou;
  return (
    <MapOnlineQuestion
      index={you.index}
      current={you.current as MapCurrentQuestion}
      you={you}
      opponent={{ index: 0, done: false, connected: true }}
      header={<header>Cabeçalho da partida</header>}
      endsAt={120_000}
      reconnecting={false}
      paused={false}
      closing={false}
      onClosed={() => undefined}
      onAction={(action) => {
        onAction(action);
        setYou((before) =>
          applyLocally(before, { type: 'answer', question: before.index, id: 1, action }),
        );
      }}
      onContinue={() => undefined}
      onExit={() => undefined}
      codes={CODES}
      worldUrl="/globe/world.json"
      {...props}
    />
  );
}
const harness: { setYou: (update: (you: MapOwnProgress) => MapOwnProgress) => void } = {
  setYou: () => undefined,
};

async function setup(
  current: Partial<MapCurrentQuestion> = {},
  props: Partial<MapOnlineQuestionProps> = {},
) {
  const onAction = vi.fn();
  const initial = playingView(peru, { index: 2, current }).you;
  render(<Harness initial={initial} onAction={onAction} {...props} />);
  // Os nomes do mapa chegam depois de montar.
  await act(async () => undefined);
  return { onAction };
}

const area = (code: string) => document.querySelector<HTMLElement>(`[data-code="${code}"]`)!;
const button = (name: string) => screen.getByRole('button', { name });
const colors = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>('[data-state]')].map((el) => [
      el.dataset['code'],
      el.dataset['state'],
    ]),
  );
const tap = (code: string, time = globe.time) => {
  globe.time = time;
  fireEvent.click(area(code));
};
const confirm = () => fireEvent.click(button('Confirmar'));
const feedback = () => screen.queryByRole('region', { name: 'Resultado da resposta' });

beforeEach(() => {
  globe.time = 0;
  vi.clearAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify({ names: WORLD_NAMES }))),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe('pergunta online no globo', () => {
  it('mostra a bandeira, o nome e o cabeçalho da partida, no lugar da barra da rodada', async () => {
    await setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Encontre no globo Peru');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByRole('img', { name: 'Bandeira: Peru' })).toBeInTheDocument();
    expect(screen.getByText('Cabeçalho da partida')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar', { name: 'Progresso da rodada' })).toBeNull();
  });

  it('tocar só seleciona, e trocar não gasta tentativa nem sai do navegador', async () => {
    const { onAction } = await setup();
    tap('BO');
    expect(colors()).toEqual({ BO: 'selected' });
    tap('CL', 100);
    expect(colors()).toEqual({ CL: 'selected' });
    expect(onAction).not.toHaveBeenCalled();
    expect(screen.queryByText(/tentativa/)).toBeNull();
  });

  it('confirma pelo botão: só a resposta confirmada vira `guess`, e a correção aparece na hora', async () => {
    const { onAction } = await setup();
    expect(button('Confirmar')).toHaveAttribute('aria-disabled', 'true');
    tap('CL');
    tap('PE', 50);
    confirm();
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith({ type: 'guess', code: 'PE' });
    expect(screen.getByText('Mandou bem!')).toBeVisible();
    expect(screen.getByText('Você encontrou: Peru.')).toBeVisible();
    expect(colors()).toEqual({ PE: 'correct' });
    expect(screen.queryByText(/pontos/)).toBeNull();
  });

  it('confirma por um novo toque no país selecionado, só depois de CONFIRM_DELAY', async () => {
    const { onAction } = await setup();
    tap('PE', 1_000);
    tap('PE', 1_000 + CONFIRM_DELAY - 1);
    expect(onAction).not.toHaveBeenCalled();
    tap('PE', 1_000 + CONFIRM_DELAY);
    expect(onAction).toHaveBeenCalledWith({ type: 'guess', code: 'PE' });
  });

  it('mostra os pontos no feedback quando a API responde', async () => {
    await setup();
    tap('PE');
    confirm();
    act(() => harness.setYou((you) => ({ ...you, current: { ...you.current!, points: 180 } })));
    expect(screen.getByText('Você encontrou: Peru. +180 pontos')).toBeVisible();
    expect(globe.uncover).toHaveBeenCalledTimes(1);
  });

  it('marca o erro com o nome do mapa, sem revelar o país, e não deixa escolher o mesmo de novo', async () => {
    const { onAction } = await setup();
    tap('BO');
    confirm();
    expect(onAction).toHaveBeenLastCalledWith({ type: 'guess', code: 'BO' });
    expect(screen.getByText('Você escolheu: Bolívia. Restam 2 tentativas.')).toBeVisible();
    expect(colors()).toEqual({ BO: 'wrong' });
    expect(feedback()).toBeNull();

    tap('BO', 1_000);
    expect(colors()).toEqual({ BO: 'wrong' });
    expect(button('Confirmar')).toHaveAttribute('aria-disabled', 'true');
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('o terceiro erro acaba a pergunta e mostra o país certo', async () => {
    const { onAction } = await setup();
    for (const code of ['BO', 'CL', 'PM']) {
      tap(code);
      confirm();
    }
    expect(onAction).toHaveBeenCalledTimes(3);
    expect(screen.getByText('Não foi dessa vez')).toBeVisible();
    // PM é uma área do globo fora do catálogo: o nome vem do mapa.
    expect(screen.getByText('Você escolheu: São Pedro e Miquelão. O certo é: Peru.')).toBeVisible();
    expect(colors()).toEqual({ BO: 'wrong', CL: 'wrong', PM: 'wrong', PE: 'correct' });
    expect(globe.flyTo).toHaveBeenCalledWith('PE', expect.any(Number));
  });

  it('"Não sei" vira `give-up` e mostra o país certo', async () => {
    const { onAction } = await setup();
    tap('BO');
    fireEvent.click(button('Não sei'));
    expect(onAction).toHaveBeenCalledWith({ type: 'give-up' });
    expect(screen.getByText('O certo é: Peru.')).toBeVisible();
    expect(colors()).toEqual({ PE: 'correct' });
  });

  it('erros que vieram da API (ao voltar à partida) ganham o nome do mapa', async () => {
    await setup({ misses: ['PM'], attemptsLeft: 2 });
    expect(
      await screen.findByText('Você escolheu: São Pedro e Miquelão. Restam 2 tentativas.'),
    ).toBeVisible();
    expect(colors()).toEqual({ PM: 'wrong' });
  });

  it('"Continuar" segue para a próxima pergunta', async () => {
    const onContinue = vi.fn();
    await setup(
      { answer: { correct: true, gaveUp: false, misses: [] }, points: 150 },
      { onContinue },
    );
    fireEvent.click(button('Continuar'));
    expect(onContinue).toHaveBeenCalled();
  });

  it('nada revela o país antes da hora, nem para o leitor de tela', async () => {
    await setup();
    tap('PE');
    const right = document.body.textContent;
    expect(colors()).toEqual({ PE: 'selected' });
    expect(screen.getByText('País selecionado. Confirme ou escolha outro.')).toBeInTheDocument();
    tap('CL', 100);
    expect(document.body.textContent).toBe(right);
    expect(screen.queryByText(/Mandou bem|encontrou|O certo é/)).toBeNull();
  });

  it('pausada (confirmação de abandonar aberta), não responde', async () => {
    const { onAction } = await setup({}, { paused: true });
    tap('PE');
    fireEvent.click(button('Não sei'));
    expect(colors()).toEqual({});
    expect(onAction).not.toHaveBeenCalled();
  });

  it('a seleção de uma pergunta não passa para a próxima', async () => {
    await setup();
    tap('CL');
    act(() =>
      harness.setYou((you) => ({
        ...you,
        index: 3,
        current: { ...you.current!, target: countryOf('AR') },
      })),
    );
    expect(colors()).toEqual({});
    expect(getCountry('AR')).toBeDefined();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Argentina');
    expect(globe.resetZoom).toHaveBeenCalled();
  });
});
