/**
 * API de mentira para testes e stories de qualquer jogo: guarda as conexões, e o teste responde por
 * elas. Cada jogo monta a visão da partida com os próprios tipos e a passa a `show`.
 */
import type { MatchSocket, TicketStorage } from './match-client';
import type { MatchServerMessage, MatchView, QueueServerMessage } from './protocol';

type AnyMatchView = MatchView<unknown, unknown, unknown>;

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

  receive(message: QueueServerMessage | MatchServerMessage<unknown, unknown, unknown> | 'pong') {
    const data = message === 'pong' ? message : JSON.stringify(message);
    this.onmessage?.call(this as unknown as WebSocket, new MessageEvent('message', { data }));
  }

  show(view: AnyMatchView) {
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

/**
 * Para stories: um `createSocket` que responde sozinho. Com `view`, forma a dupla e mostra a partida;
 * sem ela, fica procurando.
 */
export function autoReply(view?: AnyMatchView) {
  const api = new FakeApi();
  return (url: string) => {
    const socket = api.createSocket(url);
    setTimeout(() => {
      // O React monta duas vezes em desenvolvimento: só a conexão ainda aberta responde.
      if (socket.readyState === 3) return;
      if (view && url.includes('/queue')) api.match();
      else {
        socket.open();
        if (view) socket.show(view);
        else socket.receive({ type: 'searching' });
      }
      if (view) api.last.show(view);
    });
    return socket;
  };
}
