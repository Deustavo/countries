import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useEffect } from 'react';
import type { GlobeProps } from '../Globe';
import { countryOf, FakeApi, finishedView, memoryStorage, playingView, TICKET } from './fake-api';
import { MAP_TICKET_KEY } from './game';
import { MapOnlineMatch, type MapOnlineMatchProps } from './MapOnlineMatch';

const spy = vi.hoisted(() => ({ sceneLoaded: vi.fn() }));

/** three.js: só conta quando é importado. */
vi.mock('../globe-scene', () => {
  spy.sceneLoaded();
  return { GlobeScene: class {} };
});

/** Globo sem WebGL: um botão por país do conjunto. */
vi.mock('../Globe', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../Globe')>()),
  Globe({ codes, states, onPick, onReadyChange }: GlobeProps) {
    useEffect(() => onReadyChange?.(true), [onReadyChange]);
    return (
      <div data-testid="globe">
        {codes.map((code) => (
          <button
            key={code}
            data-code={code}
            data-state={states.get(code)}
            onClick={() => onPick({ code, name: code }, 0)}
          />
        ))}
      </div>
    );
  },
}));

const NAMES = { PE: 'Peru', BO: 'Bolívia', LA: 'Laos', PY: 'Paraguai' };
const fetchWorld = vi.fn(async () => new Response(JSON.stringify({ names: NAMES })));

const peru = countryOf('PE');
const laos = countryOf('LA');

function setup(props: Partial<MapOnlineMatchProps> = {}) {
  const api = new FakeApi();
  const navigate = vi.fn();
  const storage = memoryStorage();
  render(
    <MapOnlineMatch
      apiUrl="https://api.test"
      soloHref="/jogos/mapa"
      navigate={navigate}
      reload={vi.fn()}
      storage={storage}
      createSocket={api.createSocket}
      {...props}
    />,
  );
  return { api, navigate, storage };
}

const heading = (name: string | RegExp) => screen.getByRole('heading', { level: 1, name });
const area = (code: string) => document.querySelector<HTMLElement>(`[data-code="${code}"]`)!;
const button = (name: string) => screen.getByRole('button', { name });
const answer = (code: string) => {
  fireEvent.click(area(code));
  fireEvent.click(button('Confirmar'));
};
/** Forma a dupla e devolve a conexão da partida. */
function matched(api: FakeApi) {
  let socket = api.last;
  act(() => {
    socket = api.match();
  });
  return socket;
}
/** Deixa as promessas (importações, mapa) andarem. */
const settle = () => act(async () => undefined);

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchWorld);
  // Movimento reduzido: as telas trocam na hora.
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('partida online do mapa', () => {
  // Primeiro teste do arquivo: o módulo do globo ainda não foi importado por ninguém.
  it('não baixa o globo na busca, e começa a baixá-lo na contagem', async () => {
    const { api } = setup();
    act(() => {
      api.last.open();
      api.last.receive({ type: 'searching' });
    });
    await settle();
    expect(heading('Procurando adversário')).toBeVisible();
    expect(spy.sceneLoaded).not.toHaveBeenCalled();
    expect(fetchWorld).not.toHaveBeenCalled();

    act(() => api.match().show({ phase: 'countdown', remainingMs: 3_000 }));
    await settle();
    expect(heading('Adversário encontrado')).toBeVisible();
    expect(spy.sceneLoaded).toHaveBeenCalled();
    expect(fetchWorld).toHaveBeenCalledWith('/globe/world.json');
  });

  it('procura na fila do mapa, com as regras do mapa', () => {
    const { api } = setup();
    expect(api.last.url).toBe('wss://api.test/queue/map');
    expect(
      screen.getByText(
        /10 países soberanos do nível médio, em até 2 minutos, com 3 tentativas por país/,
      ),
    ).toBeVisible();
  });

  it('joga do começo ao fim: pergunta, erro, acerto com pontos, espera e resultado', async () => {
    const { api, storage } = setup();
    const socket = matched(api);
    expect(storage.getItem(MAP_TICKET_KEY)).toContain(TICKET.matchId);
    act(() => socket.show({ phase: 'countdown', remainingMs: 3_000 }));
    act(() => socket.show(playingView(peru, { opponent: { index: 2 } })));
    await settle();

    // Pergunta: bandeira, nome, cronômetro e andamento do adversário.
    expect(heading('Encontre no globo Peru')).toHaveFocus();
    expect(screen.getByRole('img', { name: 'Bandeira: Peru' })).toBeInTheDocument();
    expect(screen.getByRole('timer', { name: 'Tempo restante: 2 minutos' })).toBeVisible();
    expect(screen.getByText('Adversário na pergunta 3 de 10')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Seu progresso' })).toBeInTheDocument();

    // Erro: aparece na hora, com o nome do mapa.
    answer('BO');
    expect(socket.sent.at(-1)).toMatchObject({
      type: 'answer',
      question: 0,
      action: { type: 'guess', code: 'BO' },
    });
    expect(screen.getByText('Você escolheu: Bolívia. Restam 2 tentativas.')).toBeVisible();
    act(() =>
      socket.show(
        playingView(peru, {
          current: { misses: ['BO'], attemptsLeft: 2 },
          you: { handled: 1 },
        }),
      ),
    );

    // Acerto: correção na hora, pontos quando a API responde.
    answer('PE');
    expect(socket.sent.at(-1)).toMatchObject({ action: { type: 'guess', code: 'PE' } });
    expect(screen.getByText('Mandou bem!')).toBeVisible();
    act(() =>
      socket.show(
        playingView(peru, {
          current: {
            misses: ['BO'],
            attemptsLeft: 2,
            answer: { correct: true, gaveUp: false, misses: ['BO'] },
            points: 150,
          },
          you: { handled: 2, points: 150, results: [true], next: laos },
        }),
      ),
    );
    expect(screen.getByText('Você encontrou: Peru. +150 pontos')).toBeVisible();

    // Continuar: próxima pergunta sem esperar a API.
    fireEvent.click(button('Continuar'));
    expect(socket.sent.at(-1)).toMatchObject({ type: 'continue', question: 0 });
    expect(heading('Encontre no globo Laos')).toBeVisible();

    // Depois do último país, espera o outro na folha.
    act(() => socket.show(playingView(null, { index: 9, you: { points: 1_240 } })));
    expect(heading('Você terminou!')).toBeVisible();

    act(() => socket.show(finishedView()));
    expect(heading('Resultado da partida: Você venceu!')).toHaveFocus();
    const scores = screen.getByRole('table', { name: 'Placar' });
    expect(within(scores).getByRole('row', { name: 'Você 1.240 pontos 8 acertos' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Procurar outra partida' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toBeVisible();
  });

  it('revisa os países errados com bandeira e nome', () => {
    const { api } = setup();
    act(() => api.match().show(finishedView()));
    for (const country of [laos, countryOf('PY')]) {
      expect(screen.getByText(country.name)).toBeVisible();
      const flag = document.querySelector(`img[src$="/${country.code.toLowerCase()}.svg"]`);
      expect(flag).not.toBeNull();
    }
  });

  it('sem erros e sem acertar tudo, diz que não há país para revisar', () => {
    const { api } = setup();
    act(() =>
      api.match().show(
        finishedView({
          reason: 'time',
          outcome: 'lose',
          you: { points: 0, correct: 0, mistakes: [] },
        }),
      ),
    );
    expect(screen.getByText('Nenhum país para revisar')).toBeVisible();
  });

  it('cai e volta sem perder a pergunta nem a resposta dada na queda', async () => {
    const { api } = setup();
    const socket = matched(api);
    act(() => socket.show(playingView(peru)));
    await settle();

    act(() => socket.drop());
    expect(screen.getByText('Reconectando…')).toBeVisible();
    expect(heading('Encontre no globo Peru')).toBeVisible();

    // Responde na queda: a tela mostra na hora, e a ação espera a volta.
    answer('BO');
    expect(screen.getByText('Você escolheu: Bolívia. Restam 2 tentativas.')).toBeVisible();

    act(() => vi.advanceTimersByTime(5_000));
    const again = api.last;
    expect(again).not.toBe(socket);
    act(() => again.open());
    expect(again.sent[0]).toMatchObject({ type: 'join', credential: TICKET.credential });
    act(() => again.show(playingView(peru)));
    expect(again.sent.at(-1)).toMatchObject({ action: { type: 'guess', code: 'BO' } });
    expect(screen.queryByText('Reconectando…')).toBeNull();
    expect(screen.getByText('Você escolheu: Bolívia. Restam 2 tentativas.')).toBeVisible();
  });

  it('pede confirmação para abandonar, e sai depois de o globo descer', async () => {
    const { api, navigate } = setup();
    const socket = matched(api);
    act(() => socket.show(playingView(peru)));
    await settle();
    fireEvent.click(button('Sair da partida'));
    fireEvent.click(button('Abandonar partida'));
    expect(socket.sent.at(-1)).toEqual({ type: 'leave' });
    await settle();
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
