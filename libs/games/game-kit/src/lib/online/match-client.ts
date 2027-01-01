import {
  type ErrorCode,
  type MatchClientMessage,
  type MatchServerMessage,
  type MatchTicket,
  type MatchView,
  type OwnProgress,
  PING,
  PING_INTERVAL_MS,
  type PlayerMessage,
  PONG,
  PROTOCOL_VERSION,
  type QueueClientMessage,
  type QueueServerMessage,
  SILENCE_LIMIT_MS,
} from './protocol';

/**
 * O mínimo que o cliente precisa saber da pergunta atual de um jogo: se já foi respondida, para
 * "Continuar" valer. Nos jogos, `answer` é a resposta corrigida, ou `null` antes dela.
 */
export type AnsweredQuestion = { answer: unknown };

type PlayingViewOf<Current, Question, Mistake> = Extract<
  MatchView<Current, Question, Mistake>,
  { phase: 'playing' }
>;
type FinishedViewOf<Current, Question, Mistake> = Extract<
  MatchView<Current, Question, Mistake>,
  { phase: 'finished' }
>;

/** Por que não há partida. */
export type StateReason = Exclude<ErrorCode, 'match-not-found' | 'invalid-message'>;

/**
 * O que a tela mostra. Horários no relógio de `now`: servem para contar tempo, e não para saber que
 * horas são. Os parâmetros são os da visão da partida de cada jogo (`MatchView`).
 */
export type OnlineState<Current = unknown, Question = unknown, Mistake = unknown> =
  /** `slow`: já passou de `SLOW_SEARCH_MS`. */
  | { screen: 'searching'; since: number; slow: boolean }
  /** Ninguém apareceu até `MAX_SEARCH_MS`. */
  | { screen: 'exhausted' }
  /** `startsAt`: fim da contagem; nulo até os dois se conectarem. `resuming`: volta de uma recarga. */
  | { screen: 'found'; startsAt: number | null; resuming: boolean }
  | {
      screen: 'playing';
      /** Já com as ações que a API ainda não confirmou. */
      view: PlayingViewOf<Current, Question, Mistake>;
      endsAt: number;
      reconnecting: boolean;
    }
  | { screen: 'finished'; view: FinishedViewOf<Current, Question, Mistake> }
  | { screen: 'unavailable'; reason: StateReason };

/** O que o cliente usa de um `WebSocket`; injete um falso em testes e stories. */
export type MatchSocket = Pick<
  WebSocket,
  'readyState' | 'send' | 'close' | 'onopen' | 'onmessage' | 'onclose'
>;

export type TicketStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** O que muda de um jogo para outro; cada jogo tem o seu, fixo. */
export type MatchGame<Current, Question, Action> = {
  /** Caminho da fila do jogo na API (ex.: `/queue/map`). */
  queuePath: string;
  /** Chave do `sessionStorage` com o acesso à partida: uma por jogo, para um não retomar a do outro. */
  ticketKey: string;
  /**
   * O efeito de uma ação na tela antes da confirmação da API, com as mesmas regras dela. O que não se
   * aplica devolve o mesmo objeto: aí a ação nem é enviada.
   */
  applyLocally: (
    you: OwnProgress<Current, Question>,
    message: PlayerMessage<Action>,
  ) => OwnProgress<Current, Question>;
  /** Ajusta a ação ao que a API aceita antes de aplicá-la (ex.: corta um texto longo). */
  prepareAction?: (action: Action) => Action;
};

export type MatchClientOptions<Current, Question, Action> = MatchGame<Current, Question, Action> & {
  /** Endereço da API (`https://…`). Sem ele, o modo online fica indisponível. */
  apiUrl?: string;
  /** Onde guardar o acesso à partida, para voltar a ela ao recarregar; é secreto e vale só na aba. */
  storage?: TicketStorage;
  createSocket?: (url: string) => MatchSocket;
  now?: () => number;
};

export const SLOW_SEARCH_MS = 60_000;
export const MAX_SEARCH_MS = 5 * 60_000;
/** Por quanto tempo tenta falar com a API antes de desistir. */
export const GIVE_UP_MS = 10_000;
/** O mesmo, durante a partida: ela dura até 2 minutos, e o resultado fica guardado por mais tempo. */
export const GIVE_UP_PLAYING_MS = 130_000;
/** Uma tentativa que não recebe nada neste tempo é refeita. */
const ATTEMPT_MS = 5_000;
/** Ações sem confirmação que a tela aceita; o reenvio não pode passar do ritmo que a API aceita. */
export const MAX_PENDING = 15;
/** Uma ação sem confirmação neste tempo indica que a conexão morreu. */
export const CONFIRM_MS = 5_000;
const MAX_RETRY_DELAY_MS = 4_000;
const OPEN = 1;

/** Endereço do WebSocket de um caminho da API. */
export function socketUrl(apiUrl: string, path: string): string {
  const url = new URL(path, apiUrl);
  url.protocol = url.protocol === 'http:' ? 'ws:' : 'wss:';
  return url.href;
}

function readTicket(storage: TicketStorage | undefined, key: string): MatchTicket | undefined {
  try {
    const saved = JSON.parse(storage?.getItem(key) ?? 'null') as Partial<MatchTicket> | null;
    return typeof saved?.matchId === 'string' && typeof saved.credential === 'string'
      ? { matchId: saved.matchId, credential: saved.credential }
      : undefined;
  } catch {
    return undefined;
  }
}

function writeTicket(
  storage: TicketStorage | undefined,
  key: string,
  ticket: MatchTicket | undefined,
) {
  try {
    if (ticket) storage?.setItem(key, JSON.stringify(ticket));
    else storage?.removeItem(key);
  } catch {
    // Sem armazenamento, só se perde a volta ao recarregar.
  }
}

type TimerName = 'attempt' | 'retry' | 'giveUp' | 'ping' | 'confirm' | 'slow' | 'exhausted';

/**
 * Conversa com a API: procura adversário, entra na partida e volta a ela depois de uma queda. Não sabe
 * nada de React nem de jogo: o que é de cada um chega em `options` (`MatchGame`). A tela acompanha por
 * `subscribe` e `getState`.
 */
export class MatchClient<Current extends AnsweredQuestion, Question, Mistake, Action> {
  private state: OnlineState<Current, Question, Mistake>;
  private readonly listeners = new Set<() => void>();
  private readonly now: () => number;
  private socket: MatchSocket | undefined;
  private ticket: MatchTicket | undefined;
  /** Refaz a conexão atual. */
  private reconnect: (() => void) | undefined;
  private attempts = 0;
  /** Último estado que a API mandou, sem as ações pendentes. */
  private confirmed: PlayingViewOf<Current, Question, Mistake> | undefined;
  /** Ações já na tela que a API ainda não confirmou, em ordem. */
  private pending: (PlayerMessage<Action> & { id: number })[] = [];
  private lastId = 0;
  /** Se a conexão atual já trouxe o estado: antes dele, as ações só entram na lista. */
  private synced = false;
  private readonly timers: Record<TimerName, ReturnType<typeof setTimeout> | undefined> = {
    attempt: undefined,
    retry: undefined,
    giveUp: undefined,
    ping: undefined,
    confirm: undefined,
    slow: undefined,
    exhausted: undefined,
  };

  constructor(private readonly options: MatchClientOptions<Current, Question, Action>) {
    this.now = options.now ?? (() => performance.now());
    this.state = { screen: 'searching', since: this.now(), slow: false };
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  readonly getState = (): OnlineState<Current, Question, Mistake> => this.state;

  /** Volta à partida guardada nesta aba ou, sem uma, procura adversário. */
  start(): void {
    this.stop();
    this.ticket = readTicket(this.options.storage, this.options.ticketKey);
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

  /** Responde à pergunta atual: aparece na hora e vai para a API em seguida, ou quando ela voltar. */
  readonly answer = (action: Action): void => {
    if (this.state.screen !== 'playing' || this.pending.length >= MAX_PENDING) return;
    const { you } = this.state.view;
    const { applyLocally, prepareAction } = this.options;
    const message: PlayerMessage<Action> = {
      type: 'answer',
      question: you.index,
      action: prepareAction ? prepareAction(action) : action,
    };
    // Sem efeito na tela, também não teria na API: as regras são as mesmas.
    if (applyLocally(you, message) !== you) this.act(message);
  };

  /**
   * Vai para a próxima pergunta. Se a resposta ainda não foi confirmada, a troca acontece assim que
   * for. Numa queda, espera a volta: a API só conta o tempo da pergunta depois de receber isto.
   */
  readonly next = (): void => {
    if (this.state.screen !== 'playing' || this.state.reconnecting) return;
    const { index, current } = this.state.view.you;
    if (current?.answer == null) return;
    if (this.pending.some((m) => m.type === 'continue' && m.question === index)) return;
    this.act({ type: 'continue', question: index });
  };

  private act(message: PlayerMessage<Action>): void {
    const numbered = { ...message, id: ++this.lastId };
    this.pending.push(numbered);
    if (this.synced) {
      this.send(numbered);
      this.awaitConfirmation();
    }
    this.showPending();
  }

  /** Redesenha a partida: o que a API confirmou, mais as ações pendentes. */
  private showPending(): void {
    if (this.state.screen !== 'playing' || !this.confirmed) return;
    const you = this.pending.reduce(this.options.applyLocally, this.confirmed.you);
    this.set({ ...this.state, view: { ...this.confirmed, you } });
  }

  private awaitConfirmation(): void {
    const { socket } = this;
    if (socket) this.timers.confirm ??= setTimeout(() => this.lost(socket), CONFIRM_MS);
  }

  private confirm(view: PlayingViewOf<Current, Question, Mistake>): void {
    const { handled } = view.you;
    this.confirmed = view;
    this.lastId = Math.max(this.lastId, handled);
    this.pending = this.pending.filter(({ id }) => id > handled);
    // Numa conexão nova, o que não chegou à API pela anterior vai de novo.
    if (!this.synced) for (const message of this.pending) this.send(message);
    this.synced = true;
    this.clear('confirm');
    if (this.pending.length > 0) this.awaitConfirmation();
  }

  private forgetActions(): void {
    this.confirmed = undefined;
    this.pending = [];
    this.lastId = 0;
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
    this.connect(this.options.queuePath, hello, (message: QueueServerMessage) => {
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
    this.forgetActions();
    const hello: MatchClientMessage<Action> = {
      type: 'join',
      version: PROTOCOL_VERSION,
      credential: ticket.credential,
    };
    this.connect(
      `/matches/${ticket.matchId}`,
      hello,
      (message: MatchServerMessage<Current, Question, Mistake>) => {
        if (message.type === 'error') return this.failed(message.code);
        if (message.type === 'state') this.show(message.view, ticket);
      },
    );
  }

  private show(view: MatchView<Current, Question, Mistake>, ticket: MatchTicket): void {
    switch (view.phase) {
      case 'connecting':
        return this.set({ screen: 'found', startsAt: null, resuming: false });
      case 'countdown':
        return this.set({
          screen: 'found',
          startsAt: this.now() + view.remainingMs,
          resuming: false,
        });
      case 'playing': {
        this.confirm(view);
        const you = this.pending.reduce(this.options.applyLocally, view.you);
        return this.set({
          screen: 'playing',
          view: { ...view, you },
          endsAt: this.now() + view.remainingMs,
          reconnecting: false,
        });
      }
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
      // Uma ação recusada não acaba com a partida: a tela volta ao que a API confirmou.
      case 'invalid-message':
        this.pending = [];
        this.clear('confirm');
        return this.showPending();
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

  private send(message: MatchClientMessage<Action>): boolean {
    if (this.socket?.readyState !== OPEN) return false;
    this.socket.send(JSON.stringify(message));
    return true;
  }

  private keepTicket(ticket: MatchTicket | undefined): void {
    this.ticket = ticket;
    writeTicket(this.options.storage, this.options.ticketKey, ticket);
  }

  private closeSocket(): void {
    const { socket } = this;
    // Antes de fechar: o fechamento pedido aqui não pode parecer uma queda.
    this.socket = undefined;
    this.synced = false;
    this.clear('attempt', 'ping', 'confirm');
    socket?.close();
  }

  private disconnect(): void {
    this.closeSocket();
    this.reconnect = undefined;
    this.attempts = 0;
    this.clear('retry', 'giveUp');
  }

  private clear(...names: TimerName[]): void {
    for (const name of names) {
      clearTimeout(this.timers[name]);
      this.timers[name] = undefined;
    }
  }

  private set(state: OnlineState<Current, Question, Mistake>): void {
    this.state = state;
    for (const listener of [...this.listeners]) listener();
  }
}
