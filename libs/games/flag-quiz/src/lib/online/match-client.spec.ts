import type { AnswerRecord } from '../round-state';
import { FakeApi, memoryStorage, playingView, questionOf, TICKET } from './fake-api';
import {
  CONFIRM_MS,
  GIVE_UP_MS,
  MatchClient,
  MAX_PENDING,
  MAX_SEARCH_MS,
  SLOW_SEARCH_MS,
  socketUrl,
  TICKET_KEY,
} from './match-client';
import { PROTOCOL_VERSION } from './protocol';

const question = questionOf('flag-to-name');
const following = questionOf('name-to-flag');
const right = { type: 'select', code: question.answer.code } as const;
const record: AnswerRecord = {
  question,
  correct: true,
  response: { selectedCode: question.answer.code },
  review: [],
};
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

  /** O que a API manda depois de corrigir a resposta certa à primeira pergunta. */
  const corrected = (handled = 1) =>
    playingView(question, {
      current: { answer: record, points: 180 },
      you: { points: 180, results: [true], next: following, handled },
    });
  const you = (client: MatchClient) => {
    const state = client.getState();
    if (state.screen !== 'playing') throw new Error(state.screen);
    return state.view.you;
  };

  it('mostra a correção e a pergunta seguinte sem esperar a API', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.answer(right);
    expect(you(client)).toMatchObject({
      results: [true],
      points: 0,
      current: { answer: { correct: true }, points: null },
    });
    socket.show(corrected());
    expect(you(client)).toMatchObject({ points: 180, current: { points: 180 } });

    client.next();
    expect(you(client)).toMatchObject({
      index: 1,
      results: [true],
      current: { question: following, answer: null, attemptsLeft: 2 },
    });
    expect(socket.sent.slice(1)).toEqual([
      { type: 'answer', question: 0, action: right, id: 1 },
      { type: 'continue', question: 0, id: 2 },
    ]);
  });

  it('"Continuar" antes da confirmação troca de pergunta assim que ela chega, uma vez só', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.answer(right);
    client.next();
    client.next();
    expect(socket.sent).toHaveLength(3);
    expect(you(client).index).toBe(0);
    socket.show(corrected());
    expect(you(client)).toMatchObject({ index: 1, current: { question: following } });
  });

  it('uma novidade do adversário não desfaz o que ainda não foi confirmado', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.answer(right);
    socket.show(playingView(question, { opponent: { index: 3 } }));
    expect(client.getState()).toMatchObject({
      view: { opponent: { index: 3 }, you: { current: { answer: { correct: true } } } },
    });
  });

  it('se a API discorda, vale o que ela diz', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.answer(right);
    const wrong = { ...record, correct: false };
    socket.show(
      playingView(question, {
        current: { answer: wrong, points: 0 },
        you: { results: [false], handled: 1 },
      }),
    );
    expect(you(client)).toMatchObject({ results: [false], current: { answer: wrong } });

    client.next();
    socket.receive({ type: 'error', code: 'invalid-message' });
    expect(you(client).results).toEqual([false]);
  });

  it('não envia o que não tem efeito', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(question));
    client.next();
    client.answer({ type: 'give-up' });
    client.answer(right);
    client.answer(right);
    expect(socket.sent).toHaveLength(2);
  });

  it('corta o texto no tamanho que a API aceita', () => {
    const { api, client } = setup();
    const socket = api.match();
    socket.show(playingView(questionOf('type-name')));
    client.answer({ type: 'submit-text', text: 'x'.repeat(500) });
    expect(socket.sent.at(-1)).toMatchObject({ action: { text: 'x'.repeat(100) } });
  });

  it('guarda a resposta dada numa queda e a envia na volta, com a mesma credencial', () => {
    const { api, client } = setup();
    api.match().show(playingView(question));
    api.last.drop();
    expect(client.getState()).toMatchObject({ screen: 'playing', reconnecting: true });
    client.answer(right);
    expect(you(client).results).toEqual([true]);
    // A pergunta seguinte espera a volta: a API só conta o tempo dela depois.
    client.next();

    vi.advanceTimersByTime(500);
    api.last.open();
    const joined = { type: 'join', version: PROTOCOL_VERSION, credential: TICKET.credential };
    expect(api.last.sent).toEqual([joined]);
    api.last.show(playingView(question));
    expect(client.getState()).toMatchObject({ reconnecting: false });
    expect(api.last.sent).toEqual([joined, { type: 'answer', question: 0, action: right, id: 1 }]);
  });

  it('na volta, não reenvia o que a API já tinha tratado', () => {
    const { api, client } = setup();
    api.match().show(playingView(question));
    client.answer(right);
    api.last.drop();
    vi.advanceTimersByTime(500);
    api.last.open();
    api.last.show(corrected());
    expect(api.last.sent).toHaveLength(1);
    client.next();
    expect(api.last.sent.at(-1)).toEqual({ type: 'continue', question: 0, id: 2 });
  });

  it('depois de recarregar, continua a numeração da API', () => {
    const { api, client } = setup({ saved: true });
    api.last.open();
    api.last.show(corrected(7));
    client.next();
    expect(api.last.sent.at(-1)).toMatchObject({ id: 8 });
  });

  it('refaz a conexão se uma ação não é confirmada', () => {
    const { api, client } = setup();
    api.match().show(playingView(question));
    client.answer(right);
    vi.advanceTimersByTime(CONFIRM_MS - 1);
    expect(client.getState()).toMatchObject({ reconnecting: false });
    vi.advanceTimersByTime(1);
    expect(client.getState()).toMatchObject({ reconnecting: true });
  });

  it('numa queda longa, para de acumular ações', () => {
    const pairs = questionOf('match-pairs');
    const { api, client } = setup();
    api.match().show(playingView(pairs));
    api.last.drop();
    for (let i = 0; i < 40; i++)
      client.answer({ type: 'pick', side: 'flag', code: pairs.answer.code });
    vi.advanceTimersByTime(500);
    api.last.open();
    api.last.show(playingView(pairs));
    expect(api.last.sent).toHaveLength(1 + MAX_PENDING);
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
