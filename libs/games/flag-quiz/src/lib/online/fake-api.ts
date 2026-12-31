/** API de mentira para testes e stories: guarda as conexões, e o teste responde por elas. */
import { getCountries } from '@countries/countries';
import { seededRng } from '@countries/game-kit/settings';
import { createRound, type Question, type QuestionType } from '../round';
import { emptyPairs } from '../round-state';
import type { MatchSocket, TicketStorage } from './match-client';
import type {
  CurrentQuestion,
  MatchServerMessage,
  MatchView,
  QueueServerMessage,
} from './protocol';

export class FakeSocket implements MatchSocket {
  readyState: MatchSocket['readyState'] = 0;
  onopen: MatchSocket['onopen'] = null;
  onmessage: MatchSocket['onmessage'] = null;
  onclose: MatchSocket['onclose'] = null;
  /** Tudo o que o site enviou, menos o sinal de vida. */
  readonly sent: unknown[] = [];
  pings = 0;

  constructor(readonly url: string) {}

  send(data: string) {
    if (data === 'ping') this.pings++;
    else this.sent.push(JSON.parse(data));
  }

  /** Fechada pelo site. */
  close() {
    this.readyState = 3;
  }

  open() {
    this.readyState = 1;
    this.onopen?.call(this as unknown as WebSocket, new Event('open'));
  }

  receive(message: QueueServerMessage | MatchServerMessage | 'pong') {
    const data = message === 'pong' ? message : JSON.stringify(message);
    this.onmessage?.call(this as unknown as WebSocket, new MessageEvent('message', { data }));
  }

  show(view: MatchView) {
    this.receive({ type: 'state', view });
  }

  /** Caiu, ou foi fechada pela API. */
  drop() {
    this.readyState = 3;
    this.onclose?.call(this as unknown as WebSocket, new CloseEvent('close'));
  }
}

export class FakeApi {
  readonly sockets: FakeSocket[] = [];
  readonly createSocket = (url: string) => {
    const socket = new FakeSocket(url);
    this.sockets.push(socket);
    return socket;
  };

  /** Conexão mais recente. */
  get last(): FakeSocket {
    const socket = this.sockets.at(-1);
    if (!socket) throw new Error('nenhuma conexão');
    return socket;
  }

  /** Forma a dupla e abre a conexão da partida. */
  match(): FakeSocket {
    this.last.open();
    this.last.receive({ type: 'searching' });
    this.last.receive({ type: 'matched', ...TICKET });
    this.last.open();
    return this.last;
  }
}

export const TICKET = { matchId: 'b'.repeat(64), credential: 'a'.repeat(32) };

export function memoryStorage(initial: Record<string, string> = {}): TicketStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

export const questionOf = (type: QuestionType): Question =>
  createRound(getCountries(), seededRng(7), { types: [type] })[0];

type PlayingView = Extract<MatchView, { phase: 'playing' }>;

export function playingView(
  question: Question | null,
  {
    index = 0,
    current,
    you,
    opponent,
    remainingMs = 120_000,
  }: {
    index?: number;
    current?: Partial<CurrentQuestion>;
    you?: Partial<PlayingView['you']>;
    opponent?: Partial<PlayingView['opponent']>;
    remainingMs?: number;
  } = {},
): PlayingView {
  return {
    phase: 'playing',
    remainingMs,
    you: {
      index,
      points: 0,
      results: Array.from({ length: index }, () => true),
      current: question && {
        question,
        pairs: emptyPairs,
        attemptsLeft: 2,
        missed: false,
        misses: [],
        answer: null,
        points: null,
        ...current,
      },
      next: null,
      handled: 0,
      ...you,
    },
    opponent: { index: 0, done: false, connected: true, ...opponent },
  };
}
