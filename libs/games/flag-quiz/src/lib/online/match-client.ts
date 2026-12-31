import {
  type ErrorCode,
  type MatchClientMessage,
  type MatchServerMessage,
  type MatchTicket,
  type MatchView,
  PING,
  PING_INTERVAL_MS,
  PONG,
  PROTOCOL_VERSION,
  type QueueClientMessage,
  type QueueServerMessage,
  SILENCE_LIMIT_MS,
} from './protocol';
import type { AnswerAction } from '../round-state';

type ViewIn<P extends MatchView['phase']> = Extract<MatchView, { phase: P }>;

/** Por que não há partida. */
export type StateReason = Exclude<ErrorCode, 'match-not-found' | 'invalid-message'>;

/** Horários no relógio de `now`: servem para contar tempo, e não para saber que horas são. */
export type OnlineState =
  /** `slow`: já passou de `SLOW_SEARCH_MS`. */
  | { screen: 'searching'; since: number; slow: boolean }
  /** Ninguém apareceu até `MAX_SEARCH_MS`. */
  | { screen: 'exhausted' }
  /** `startsAt`: fim da contagem; nulo até os dois se conectarem. `resuming`: volta de uma recarga. */
  | { screen: 'found'; startsAt: number | null; resuming: boolean }
  | {
      screen: 'playing';
      view: ViewIn<'playing'>;
      endsAt: number;
      reconnecting: boolean;
      /** Se há uma resposta enviada e ainda não corrigida. */
      pending: boolean;
    }
  | { screen: 'finished'; view: ViewIn<'finished'> }
  | { screen: 'unavailable'; reason: StateReason };

/** O que o cliente usa de um `WebSocket`; injete um falso em testes e stories. */
export type MatchSocket = Pick<
  WebSocket,
  'readyState' | 'send' | 'close' | 'onopen' | 'onmessage' | 'onclose'
>;

export type TicketStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type MatchClientOptions = {
  /** Endereço da API (`https://…`). Sem ele, o modo online fica indisponível. */
  apiUrl?: string;
  /** Onde guardar o acesso à partida, para voltar a ela ao recarregar; é secreto e vale só na aba. */
  storage?: TicketStorage;
  createSocket?: (url: string) => MatchSocket;
  now?: () => number;
};

export const TICKET_KEY = 'countries:flag-quiz:match';
export const SLOW_SEARCH_MS = 60_000;
export const MAX_SEARCH_MS = 5 * 60_000;
/** Por quanto tempo tenta falar com a API antes de desistir. */
export const GIVE_UP_MS = 10_000;
/** O mesmo, durante a partida: ela dura até 2 minutos, e o resultado fica guardado por mais tempo. */
export const GIVE_UP_PLAYING_MS = 130_000;
/** Uma tentativa que não recebe nada neste tempo é refeita. */
const ATTEMPT_MS = 5_000;
const MAX_RETRY_DELAY_MS = 4_000;
const OPEN = 1;

/** Endereço do WebSocket de um caminho da API. */
export function socketUrl(apiUrl: string, path: string): string {
  const url = new URL(path, apiUrl);
  url.protocol = url.protocol === 'http:' ? 'ws:' : 'wss:';
  return url.href;
}

function readTicket(storage: TicketStorage | undefined): MatchTicket | undefined {
  try {
    const saved = JSON.parse(storage?.getItem(TICKET_KEY) ?? 'null') as Partial<MatchTicket> | null;
    return typeof saved?.matchId === 'string' && typeof saved.credential === 'string'
      ? { matchId: saved.matchId, credential: saved.credential }
      : undefined;
  } catch {
    return undefined;
  }
}

function writeTicket(storage: TicketStorage | undefined, ticket: MatchTicket | undefined) {
  try {
    if (ticket) storage?.setItem(TICKET_KEY, JSON.stringify(ticket));
    else storage?.removeItem(TICKET_KEY);
  } catch {
    // Sem armazenamento, só se perde a volta ao recarregar.
  }
}

/**
 * Conversa com a API: procura adversário, entra na partida e volta a ela depois de uma queda. Não sabe
 * nada de React; a tela acompanha por `subscribe` e `getState`.
 */
export class MatchClient {
  private state: OnlineState;
  private readonly listeners = new Set<() => void>();
  private readonly now: () => number;
  private socket: MatchSocket | undefined;
  private ticket: MatchTicket | undefined;
  /** Refaz a conexão atual. */
  private reconnect: (() => void) | undefined;
  private attempts = 0;
  private readonly timers: Record<
    'attempt' | 'retry' | 'giveUp' | 'ping' | 'slow' | 'exhausted',
    ReturnType<typeof setTimeout> | undefined
  > = {
    attempt: undefined,
    retry: undefined,
    giveUp: undefined,
    ping: undefined,
    slow: undefined,
    exhausted: undefined,
  };

  constructor(private readonly options: MatchClientOptions) {
    this.now = options.now ?? (() => performance.now());
    this.state = { screen: 'searching', since: this.now(), slow: false };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  readonly getState = (): OnlineState => this.state;

  /** Volta à partida guardada nesta aba ou, sem uma, procura adversário. */
  start(): void {
    this.stop();
    this.ticket = readTicket(this.options.storage);
    if (!this.ticket) return this.search();
    this.set({ screen: 'found', startsAt: null, resuming: true });
    this.enterMatch(this.ticket);
  }

  /** Procura outro adversário, esquecendo a partida anterior. */
  searchAgain(): void {
    this.keepTicket(undefined);
    this.search();
  }

  /** Fecha tudo sem avisar a API: numa partida, conta como queda. */
  stop(): void {
    this.disconnect();
    this.clear('slow', 'exhausted');
  }

  /** Desiste da busca ou abandona a partida. */
  leave(): void {
    if (this.ticket) this.send({ type: 'leave' });
    this.keepTicket(undefined);
    this.stop();
  }

  readonly answer = (action: AnswerAction): void => {
    const question = this.position();
    if (question === undefined || !this.send({ type: 'answer', question, action })) return;
    if (this.state.screen === 'playing') this.set({ ...this.state, pending: true });
  };

  readonly next = (): void => {
    const question = this.position();
    if (question !== undefined) this.send({ type: 'continue', question });
  };

  private position(): number | undefined {
    return this.state.screen === 'playing' ? this.state.view.you.index : undefined;
  }

  private search(returning?: MatchTicket): void {
    this.clear('slow', 'exhausted');
    this.set({ screen: 'searching', since: this.now(), slow: false });
    this.timers.slow = setTimeout(() => {
      if (this.state.screen === 'searching') this.set({ ...this.state, slow: true });
    }, SLOW_SEARCH_MS);
    this.timers.exhausted = setTimeout(() => {
      this.stop();
      this.set({ screen: 'exhausted' });
    }, MAX_SEARCH_MS);

    // O direito à frente da fila vale uma vez: numa reconexão, a API o ignora.
    const hello: QueueClientMessage = {
      type: 'search',
      version: PROTOCOL_VERSION,
      ...(returning && { returning }),
    };
    this.connect('/queue', hello, (message: QueueServerMessage) => {
      if (message.type === 'error') return this.failed(message.code);
      if (message.type !== 'matched') return;
      const ticket = { matchId: message.matchId, credential: message.credential };
      this.clear('slow', 'exhausted');
      this.keepTicket(ticket);
      this.set({ screen: 'found', startsAt: null, resuming: false });
      this.enterMatch(ticket);
    });
  }

  private enterMatch(ticket: MatchTicket): void {
    const hello: MatchClientMessage = {
      type: 'join',
      version: PROTOCOL_VERSION,
      credential: ticket.credential,
    };
    this.connect(`/matches/${ticket.matchId}`, hello, (message: MatchServerMessage) => {
      if (message.type === 'error') return this.failed(message.code);
      if (message.type === 'state') this.show(message.view, ticket);
    });
  }

  private show(view: MatchView, ticket: MatchTicket): void {
    switch (view.phase) {
      case 'connecting':
        return this.set({ screen: 'found', startsAt: null, resuming: false });
      case 'countdown':
        return this.set({
          screen: 'found',
          startsAt: this.now() + view.remainingMs,
          resuming: false,
        });
      case 'playing':
        return this.set({
          screen: 'playing',
          view,
          endsAt: this.now() + view.remainingMs,
          reconnecting: false,
          pending: false,
        });
      case 'finished':
        this.keepTicket(undefined);
        this.disconnect();
        return this.set({ screen: 'finished', view });
      case 'cancelled':
        this.keepTicket(undefined);
        return this.search(ticket);
    }
  }

  private failed(code: ErrorCode): void {
    switch (code) {
      // Uma mensagem recusada não acaba com a partida; se insistir, a API fecha a conexão.
      case 'invalid-message':
        return;
      // A partida guardada nesta aba já foi apagada.
      case 'match-not-found':
        return this.searchAgain();
      case 'replaced':
        this.keepTicket(undefined);
    }
    this.stop();
    this.set({ screen: 'unavailable', reason: code });
  }

  /** Abre uma conexão no lugar da atual e a refaz se cair, até desistir. */
  private connect<M>(path: string, hello: object, onMessage: (message: M) => void): void {
    this.disconnect();
    const { apiUrl, createSocket = (url: string): MatchSocket => new WebSocket(url) } =
      this.options;
    this.reconnect = () => {
      this.closeSocket();
      let socket: MatchSocket;
      try {
        if (!apiUrl) throw new Error('API não configurada');
        socket = createSocket(socketUrl(apiUrl, path));
      } catch {
        return this.failed('unavailable');
      }
      this.socket = socket;
      let lastSeen = this.now();
      this.timers.attempt = setTimeout(() => this.lost(socket), ATTEMPT_MS);

      socket.onopen = () => {
        socket.send(JSON.stringify(hello));
        this.timers.ping = setInterval(() => {
          if (this.now() - lastSeen > SILENCE_LIMIT_MS) this.lost(socket);
          else if (socket.readyState === OPEN) socket.send(PING);
        }, PING_INTERVAL_MS);
      };
      socket.onmessage = ({ data }: MessageEvent) => {
        if (this.socket !== socket) return;
        lastSeen = this.now();
        if (data === PONG) return;
        this.attempts = 0;
        this.clear('attempt', 'giveUp');
        onMessage(JSON.parse(String(data)) as M);
      };
      socket.onclose = () => this.lost(socket);
    };
    this.waitForApi();
    this.reconnect();
  }

  /** Marca quando desistir, contando da primeira falha. */
  private waitForApi(): void {
    this.timers.giveUp ??= setTimeout(
      () => this.failed('unavailable'),
      this.state.screen === 'playing' ? GIVE_UP_PLAYING_MS : GIVE_UP_MS,
    );
  }

  /** A conexão caiu ou parou de responder: tenta de novo, com espera crescente. */
  private lost(socket: MatchSocket): void {
    if (this.socket !== socket) return;
    this.closeSocket();
    if (this.state.screen === 'playing') this.set({ ...this.state, reconnecting: true });
    this.waitForApi();
    const delay = Math.min(500 * 2 ** this.attempts++, MAX_RETRY_DELAY_MS);
    this.timers.retry = setTimeout(() => this.reconnect?.(), delay);
  }

  private send(message: MatchClientMessage): boolean {
    if (this.socket?.readyState !== OPEN) return false;
    this.socket.send(JSON.stringify(message));
    return true;
  }

  private keepTicket(ticket: MatchTicket | undefined): void {
    this.ticket = ticket;
    writeTicket(this.options.storage, ticket);
  }

  private closeSocket(): void {
    const { socket } = this;
    // Antes de fechar: o fechamento pedido aqui não pode parecer uma queda.
    this.socket = undefined;
    this.clear('attempt', 'ping');
    socket?.close();
  }

  private disconnect(): void {
    this.closeSocket();
    this.reconnect = undefined;
    this.attempts = 0;
    this.clear('retry', 'giveUp');
  }

  private clear(...names: (keyof MatchClient['timers'])[]): void {
    for (const name of names) {
      clearTimeout(this.timers[name]);
      this.timers[name] = undefined;
    }
  }

  private set(state: OnlineState): void {
    this.state = state;
    for (const listener of [...this.listeners]) listener();
  }
}
