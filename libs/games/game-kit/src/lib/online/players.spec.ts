import {
  createPlayersStore,
  PLAYERS_INTERVAL_MS,
  PLAYERS_OFFLINE_INTERVAL_MS,
  PLAYERS_TIMEOUT_MS,
  playersLabel,
} from './players';

const PLAYERS = { flags: 12, map: 1 };
const ONLINE = { status: 'online', players: PLAYERS };
const OFFLINE = { status: 'offline' };

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const flush = () => vi.advanceTimersByTimeAsync(0);

let visibility: DocumentVisibilityState;

function setVisibility(value: DocumentVisibilityState) {
  visibility = value;
  document.dispatchEvent(new Event('visibilitychange'));
}

/** `answer` responde a cada consulta; troque-a para mudar a resposta das próximas. */
function setup(answer: () => Response | Promise<Response> = () => reply({ players: PLAYERS })) {
  const api = { answer };
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => api.answer());
  const store = createPlayersStore({ apiUrl: 'https://api.test', fetch });
  return { api, fetch, store, listener: vi.fn() };
}

beforeEach(() => {
  vi.useFakeTimers();
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('playersLabel', () => {
  it.each([
    [0, '0 jogadores online'],
    [1, '1 jogador online'],
    [2, '2 jogadores online'],
    [1234, '1.234 jogadores online'],
  ])('%i: "%s"', (count, text) => {
    expect(playersLabel(count)).toBe(text);
  });
});

describe('resposta', () => {
  it('fica em `checking` até a primeira chegar', async () => {
    const { store, fetch, listener } = setup();
    expect(fetch).not.toHaveBeenCalled();
    store.subscribe(listener);
    expect(store.getSnapshot()).toEqual({ status: 'checking' });
    await flush();
    expect(store.getSnapshot()).toEqual(ONLINE);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getServerSnapshot()).toEqual({ status: 'checking' });
  });

  it('pede sem cache e sem cabeçalhos próprios', () => {
    const { store, fetch, listener } = setup();
    store.subscribe(listener);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.test/players');
    expect(init.cache).toBe('no-store');
    expect(init.headers).toBeUndefined();
  });

  it('aceita a falta de um jogo', async () => {
    const { store, listener } = setup(() => reply({ players: { flags: 3 } }));
    store.subscribe(listener);
    await flush();
    expect(store.getSnapshot()).toEqual({ status: 'online', players: { flags: 3 } });
  });

  it('só troca o objeto quando o conteúdo muda', async () => {
    const { api, store, listener } = setup();
    store.subscribe(listener);
    await flush();
    const first = store.getSnapshot();
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(store.getSnapshot()).toBe(first);
    expect(listener).toHaveBeenCalledTimes(1);

    api.answer = () => reply({ players: { flags: 13, map: 1 } });
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(store.getSnapshot()).toEqual({ status: 'online', players: { flags: 13, map: 1 } });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it.each<[string, () => Response | Promise<Response>]>([
    ['sem rede', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['erro do servidor', () => reply({ players: PLAYERS }, 503)],
    ['rota que não existe', () => reply({}, 404)],
    ['algo que não é JSON', () => new Response('<html>')],
    ['nulo', () => reply(null)],
    ['sem `players`', () => reply({})],
    ['uma lista', () => reply({ players: [1, 2] })],
    ['número negativo', () => reply({ players: { flags: -1 } })],
    ['número quebrado', () => reply({ players: { flags: 1.5 } })],
    ['texto', () => reply({ players: { flags: '12' } })],
  ])('offline: %s', async (_name, answer) => {
    const { store, listener } = setup(answer);
    store.subscribe(listener);
    await flush();
    expect(store.getSnapshot()).toEqual(OFFLINE);
  });

  it('offline depois de 5 s, e a resposta atrasada não vale', async () => {
    let respond!: (response: Response) => void;
    const { store, fetch, listener } = setup(() => new Promise((resolve) => (respond = resolve)));
    store.subscribe(listener);
    await vi.advanceTimersByTimeAsync(PLAYERS_TIMEOUT_MS - 1);
    expect(store.getSnapshot()).toEqual({ status: 'checking' });
    await vi.advanceTimersByTimeAsync(1);
    expect(store.getSnapshot()).toEqual(OFFLINE);
    expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(true);

    respond(reply({ players: PLAYERS }));
    await flush();
    expect(store.getSnapshot()).toEqual(OFFLINE);
    expect(vi.getTimerCount()).toBe(1);
  });

  it('429 mantém o que já se sabia', async () => {
    const { api, store, fetch, listener } = setup(() => reply({}, 429));
    store.subscribe(listener);
    await flush();
    expect(store.getSnapshot()).toEqual({ status: 'checking' });

    api.answer = () => reply({ players: PLAYERS });
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    const online = store.getSnapshot();
    expect(online).toEqual(ONLINE);

    api.answer = () => reply({}, 429);
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(store.getSnapshot()).toBe(online);
  });

  it.each([undefined, ''])('offline sem endereço da API (%j), sem pedir nada', async (apiUrl) => {
    const fetch = vi.fn();
    const store = createPlayersStore({ apiUrl, fetch });
    store.subscribe(vi.fn());
    await flush();
    expect(store.getSnapshot()).toEqual(OFFLINE);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe('intervalos', () => {
  it('60 s online e 20 s offline', async () => {
    const { api, store, fetch, listener } = setup();
    store.subscribe(listener);
    await flush();
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS - 1);
    expect(fetch).toHaveBeenCalledTimes(1);

    api.answer = () => reply({}, 500);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(store.getSnapshot()).toEqual(OFFLINE);

    await vi.advanceTimersByTimeAsync(PLAYERS_OFFLINE_INTERVAL_MS - 1);
    expect(fetch).toHaveBeenCalledTimes(2);
    api.answer = () => reply({ players: PLAYERS });
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(store.getSnapshot()).toEqual(ONLINE);
  });
});

describe('página visível', () => {
  it('não consulta oculta e consulta assim que volta', async () => {
    const { store, fetch, listener } = setup();
    store.subscribe(listener);
    await flush();
    setVisibility('hidden');
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetch).toHaveBeenCalledTimes(1);

    setVisibility('visible');
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('aberta em segundo plano, espera ser vista', async () => {
    visibility = 'hidden';
    const { store, fetch, listener } = setup();
    store.subscribe(listener);
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(fetch).not.toHaveBeenCalled();
    setVisibility('visible');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ignora a resposta que chega com a página oculta', async () => {
    let respond!: (response: Response) => void;
    const { store, fetch, listener } = setup(() => new Promise((resolve) => (respond = resolve)));
    store.subscribe(listener);
    setVisibility('hidden');
    expect(fetch.mock.calls[0]![1].signal?.aborted).toBe(true);
    respond(reply({ players: PLAYERS }));
    await flush();
    expect(store.getSnapshot()).toEqual({ status: 'checking' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('volta do bfcache com uma consulta só, avise a visibilidade ou não', async () => {
    const { store, fetch, listener } = setup();
    store.subscribe(listener);
    await flush();
    window.dispatchEvent(new Event('pagehide'));
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('pageshow'));
    expect(fetch).toHaveBeenCalledTimes(2);

    window.dispatchEvent(new Event('pagehide'));
    setVisibility('hidden');
    setVisibility('visible');
    window.dispatchEvent(new Event('pageshow'));
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});

describe('assinantes', () => {
  it('faz um pedido só para dois e avisa os dois', async () => {
    const { store, fetch, listener } = setup();
    const other = vi.fn();
    store.subscribe(listener);
    store.subscribe(other);
    await flush();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(other).toHaveBeenCalledTimes(1);
  });

  it('para com a saída do último e recomeça com um novo', async () => {
    const { store, fetch, listener } = setup();
    const leave = store.subscribe(listener);
    const leaveOther = store.subscribe(vi.fn());
    await flush();
    leave();
    await vi.advanceTimersByTimeAsync(PLAYERS_INTERVAL_MS);
    expect(fetch).toHaveBeenCalledTimes(2);

    leaveOther();
    expect(vi.getTimerCount()).toBe(0);
    setVisibility('hidden');
    setVisibility('visible');
    window.dispatchEvent(new Event('pageshow'));
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetch).toHaveBeenCalledTimes(2);

    store.subscribe(listener);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('ignora a resposta de antes da parada, mesmo já recomeçada', async () => {
    const answers: ((response: Response) => void)[] = [];
    const { store, listener } = setup(() => new Promise((resolve) => answers.push(resolve)));
    store.subscribe(listener)();
    store.subscribe(listener);
    answers[0]!(reply({ players: { flags: 99 } }));
    await flush();
    expect(store.getSnapshot()).toEqual({ status: 'checking' });
    answers[1]!(reply({ players: PLAYERS }));
    await flush();
    expect(store.getSnapshot()).toEqual(ONLINE);
  });
});

it('é importado e criado sem navegador', async () => {
  vi.resetModules();
  vi.stubGlobal('window', undefined);
  vi.stubGlobal('document', undefined);
  const players = await import('./players');
  const store = players.createPlayersStore({ apiUrl: 'https://api.test' });
  expect(store.getSnapshot()).toBe(store.getServerSnapshot());
});
