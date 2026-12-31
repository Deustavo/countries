import { FakeApi, memoryStorage, playingView, questionOf, TICKET } from './fake-api';
import {
  GIVE_UP_MS,
  MatchClient,
  MAX_SEARCH_MS,
  SLOW_SEARCH_MS,
  socketUrl,
  TICKET_KEY,
} from './match-client';
import { PROTOCOL_VERSION } from './protocol';

const question = questionOf('flag-to-name');
const finished = {
  phase: 'finished',
  reason: 'completed',
  outcome: 'win',
  you: { points: 500, correct: 5, mistakes: [] },
  opponent: { points: 100, correct: 1 },
} as const;

function setup({ saved = false } = {}) {
  const api = new FakeApi();
  const storage = memoryStorage(saved ? { [TICKET_KEY]: JSON.stringify(TICKET) } : {});
  const client = new MatchClient({
    apiUrl: 'https://api.test',
    storage,
    createSocket: api.createSocket,
    now: () => Date.now(),
  });
  client.start();
  return { api, storage, client };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('endereço', () => {
  it('usa WebSocket seguro, menos em desenvolvimento', () => {
    expect(socketUrl('https://api.test', '/queue')).toBe('wss://api.test/queue');
    expect(socketUrl('http://localhost:8787', '/queue')).toBe('ws://localhost:8787/queue');
  });
});

describe('busca', () => {
  it('entra na fila ao começar e, com a dupla formada, na partida', () => {
    const { api, client, storage } = setup();
    expect(api.last.url).toBe('wss://api.test/queue');
    api.last.open();
    expect(api.last.sent).toEqual([{ type: 'search', version: PROTOCOL_VERSION }]);
    api.last.receive({ type: 'matched', ...TICKET });

    expect(client.getState()).toEqual({ screen: 'found', startsAt: null, resuming: false });
    // A credencial vai na mensagem, e nunca no endereço.
    expect(api.last.url).toBe(`wss://api.test/matches/${TICKET.matchId}`);
    api.last.open();
    expect(api.last.sent).toEqual([
      { type: 'join', version: PROTOCOL_VERSION, credential: TICKET.credential },
    ]);
    expect(JSON.parse(storage.getItem(TICKET_KEY) ?? '')).toEqual(TICKET);
  });

  it('avisa da espera longa em 1 minuto e para em 5', () => {
    const { api, client } = setup();
    api.last.open();
    api.last.receive({ type: 'searching' });
    const pong = () => api.last.receive('pong');
    const wait = (ms: number) => {
      for (let t = 0; t < ms; t += 10_000) {
        vi.advanceTimersByTime(10_000);
        pong();
      }
    };
    wait(SLOW_SEARCH_MS - 10_000);
    expect(client.getState()).toMatchObject({ screen: 'searching', slow: false });
    wait(10_000);
    expect(client.getState()).toMatchObject({ screen: 'searching', slow: true });
    wait(MAX_SEARCH_MS - SLOW_SEARCH_MS);
    expect(client.getState()).toEqual({ screen: 'exhausted' });
    expect(api.last.readyState).toBe(3);
    expect(api.sockets).toHaveLength(1);
  });

  it('volta a procurar sozinha se a conexão cai, sem zerar a espera', () => {
    const { api, client } = setup();
    api.last.open();
    api.last.receive({ type: 'searching' });
    const before = client.getState();
    vi.advanceTimersByTime(5_000);
    api.last.drop();
    vi.advanceTimersByTime(500);
    expect(api.sockets).toHaveLength(2);
    api.last.open();
    expect(api.last.sent).toHaveLength(1);
    expect(client.getState()).toBe(before);
  });

  it('volta à frente da fila quando a partida se desfaz', () => {
    const { api, client, storage } = setup();
    api.match().show({ phase: 'cancelled' });
    expect(client.getState()).toMatchObject({ screen: 'searching' });
    api.last.open();
    expect(api.last.sent).toEqual([
      { type: 'search', version: PROTOCOL_VERSION, returning: TICKET },
    ]);
    expect(storage.getItem(TICKET_KEY)).toBeNull();
  });

  it('ao cancelar, fecha a conexão e não tenta de novo', () => {
    const { api, client } = setup();
    api.last.open();
    client.leave();
    expect(api.last.readyState).toBe(3);
    vi.advanceTimersByTime(MAX_SEARCH_MS);
    expect(api.sockets).toHaveLength(1);
  });
});

describe('API indisponível', () => {
  it('sem endereço configurado, avisa na hora', () => {
    const client = new MatchClient({ createSocket: new FakeApi().createSocket });
    client.start();
    expect(client.getState()).toEqual({ screen: 'unavailable', reason: 'unavailable' });
  });

  it('desiste em 10 segundos sem resposta, com ou sem recusa', () => {
    for (const refuse of [true, false]) {
      const { api, client } = setup();
      const step = 500;
      for (let t = 0; t < GIVE_UP_MS - step; t += step) {
        if (refuse && api.last.readyState === 0) api.last.drop();
        vi.advanceTimersByTime(step);
      }
      expect(client.getState().screen).toBe('searching');
      expect(api.sockets.length).toBeGreaterThan(1);
      vi.advanceTimersByTime(step);
      expect(client.getState()).toEqual({ screen: 'unavailable', reason: 'unavailable' });

      const count = api.sockets.length;
      vi.advanceTimersByTime(60_000);
      expect(api.sockets).toHaveLength(count);
      client.start();
      expect(client.getState().screen).toBe('searching');
      client.stop();
    }
  });

  it.each(['rate-limited', 'outdated-client', 'unavailable'] as const)(
    'mostra o motivo %s e não insiste',
    (code) => {
      const { api, client } = setup();
      api.last.open();
      api.last.receive({ type: 'error', code });
      api.last.drop();
      vi.advanceTimersByTime(60_000);
      expect(client.getState()).toEqual({ screen: 'unavailable', reason: code });
      expect(api.sockets).toHaveLength(1);
    },
  );
});

describe('partida', () => {
  it('conta o tempo a partir da chegada da mensagem', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show({ phase: 'countdown', remainingMs: 3_000 });
    expect(client.getState()).toMatchObject({ screen: 'found', startsAt: Date.now() + 3_000 });
    socket.show(playingView(question, { remainingMs: 90_000 }));
    expect(client.getState()).toMatchObject({ screen: 'playing', endsAt: Date.now() + 90_000 });
  });

  it('envia respostas com a posição da pergunta', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question, { index: 3 }));
    client.answer({ type: 'select', code: 'BR' });
    expect(client.getState()).toMatchObject({ pending: true });
    client.next();
    expect(socket.sent.slice(1)).toEqual([
      { type: 'answer', question: 3, action: { type: 'select', code: 'BR' } },
      { type: 'continue', question: 3 },
    ]);
    socket.show(playingView(question, { index: 4 }));
    expect(client.getState()).toMatchObject({ pending: false });
  });

  it('avisa e volta com a mesma credencial depois de uma queda', () => {
    const { api, client } = setup();
    api.match().show(playingView(question));
    api.last.drop();
    expect(client.getState()).toMatchObject({ screen: 'playing', reconnecting: true });
    client.answer({ type: 'select', code: 'BR' });
    expect(client.getState()).toMatchObject({ pending: false });

    vi.advanceTimersByTime(500);
    api.last.open();
    expect(api.last.sent).toEqual([
      { type: 'join', version: PROTOCOL_VERSION, credential: TICKET.credential },
    ]);
    api.last.show(playingView(question));
    expect(client.getState()).toMatchObject({ reconnecting: false });
  });

  it('percebe a conexão que morreu sem avisar', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    vi.advanceTimersByTime(20_000);
    expect(socket.pings).toBe(2);
    expect(client.getState()).toMatchObject({ reconnecting: false });
    vi.advanceTimersByTime(10_000);
    expect(client.getState()).toMatchObject({ reconnecting: true });
  });

  it('volta à partida guardada na aba, sem passar pela fila', () => {
    const { api, client } = setup({ saved: true });
    expect(client.getState()).toEqual({ screen: 'found', startsAt: null, resuming: true });
    expect(api.last.url).toContain(TICKET.matchId);
  });

  it('procura outra se a partida guardada já não existe', () => {
    const { api, client, storage } = setup({ saved: true });
    api.last.open();
    api.last.receive({ type: 'error', code: 'match-not-found' });
    expect(client.getState().screen).toBe('searching');
    expect(api.last.url).toContain('/queue');
    expect(storage.getItem(TICKET_KEY)).toBeNull();
  });

  it('ignora dados estranhos no armazenamento', () => {
    const api = new FakeApi();
    new MatchClient({
      apiUrl: 'https://api.test',
      storage: memoryStorage({ [TICKET_KEY]: '{"matchId":1}' }),
      createSocket: api.createSocket,
    }).start();
    expect(api.last.url).toContain('/queue');
  });

  it('avisa a API ao abandonar e esquece a partida', () => {
    const { api, client, storage } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.leave();
    expect(socket.sent.at(-1)).toEqual({ type: 'leave' });
    expect(socket.readyState).toBe(3);
    expect(storage.getItem(TICKET_KEY)).toBeNull();
  });

  it('para quando a partida continua em outra aba', () => {
    const { api, client } = setup();
    api.match().receive({ type: 'error', code: 'replaced' });
    api.last.drop();
    vi.advanceTimersByTime(60_000);
    expect(client.getState()).toEqual({ screen: 'unavailable', reason: 'replaced' });
    expect(api.sockets).toHaveLength(2);
  });

  it('com o resultado, encerra e, se pedirem, procura outra', () => {
    const { api, client, storage } = setup();
    const socket = api.match();
    socket.show(finished);
    expect(client.getState()).toEqual({ screen: 'finished', view: finished });
    expect(socket.readyState).toBe(3);
    expect(storage.getItem(TICKET_KEY)).toBeNull();
    client.searchAgain();
    expect(api.last.url).toContain('/queue');
  });
});
