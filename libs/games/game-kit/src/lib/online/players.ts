/**
 * Entrada `@countries/game-kit/online/players`: quantas pessoas há em cada jogo e se a API está no ar,
 * antes de entrar na fila. É da página inicial, que não pode baixar o modo online: sem React e sem
 * importar nada além do contrato.
 */
import { PLAYERS_PATH, type PlayersResponse } from './protocol';

/** Pessoas por jogo, pelo nome do jogo na API. Um jogo pode faltar: está disponível, sem número. */
export type PlayerCounts = Readonly<Partial<Record<string, number>>>;

export type PlayersState =
  /** Ainda sem nenhuma resposta. */
  | { readonly status: 'checking' }
  | { readonly status: 'online'; readonly players: PlayerCounts }
  | { readonly status: 'offline' };

export type PlayersStoreOptions = {
  /** Endereço da API (`https://…`). Sem ele, o servidor conta como offline. */
  apiUrl?: string;
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
};

/** Para `useSyncExternalStore`: o estado só é outro objeto quando o conteúdo muda. */
export type PlayersStore = {
  /** O primeiro assinante começa as consultas, e a saída do último as encerra. */
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => PlayersState;
  /** Sempre `checking`: o HTML do servidor não sabe de ninguém. */
  getServerSnapshot: () => PlayersState;
};

export const PLAYERS_INTERVAL_MS = 60_000;
export const PLAYERS_OFFLINE_INTERVAL_MS = 20_000;
export const PLAYERS_TIMEOUT_MS = 5_000;

const CHECKING: PlayersState = { status: 'checking' };
const OFFLINE: PlayersState = { status: 'offline' };
const TOO_MANY_REQUESTS = 429;

/** Ex.: "1 jogador online", "1.234 jogadores online". */
export function playersLabel(count: number): string {
  return `${count.toLocaleString('pt-BR')} ${count === 1 ? 'jogador' : 'jogadores'} online`;
}

/** As contagens de uma resposta, ou `undefined` se ela não segue o contrato. */
function parsePlayers(data: unknown): PlayerCounts | undefined {
  const players = (data as Partial<PlayersResponse> | null)?.players;
  if (typeof players !== 'object' || players === null || Array.isArray(players)) return undefined;
  const valid = Object.values(players).every((count) => Number.isSafeInteger(count) && count >= 0);
  return valid ? players : undefined;
}

function sameState(a: PlayersState, b: PlayersState): boolean {
  if (a.status !== 'online' || b.status !== 'online') return a.status === b.status;
  const games = Object.keys(a.players);
  return (
    games.length === Object.keys(b.players).length &&
    games.every((game) => a.players[game] === b.players[game])
  );
}

/** Criar o store não consulta nada nem toca no navegador: pode ser feito no servidor. */
export function createPlayersStore({
  apiUrl,
  fetch: request = (url, init) => fetch(url, init),
}: PlayersStoreOptions = {}): PlayersStore {
  const listeners = new Set<() => void>();
  let state = CHECKING;
  /** Se está consultando: há assinantes, e a página está visível. */
  let running = false;
  let nextCheck: ReturnType<typeof setTimeout> | undefined;
  /** A consulta em andamento; a resposta de qualquer outra é ignorada. */
  let pending: { controller: AbortController; timeout: ReturnType<typeof setTimeout> } | undefined;

  /** Termina a consulta em andamento e marca a próxima. */
  function settle(next: PlayersState) {
    clearTimeout(pending?.timeout);
    pending = undefined;
    nextCheck = setTimeout(
      check,
      next.status === 'offline' ? PLAYERS_OFFLINE_INTERVAL_MS : PLAYERS_INTERVAL_MS,
    );
    if (sameState(state, next)) return;
    state = next;
    for (const listener of [...listeners]) listener();
  }

  /** O estado segundo a API, ou `undefined` se ela recusou por excesso de consultas. */
  async function ask(signal: AbortSignal): Promise<PlayersState | undefined> {
    try {
      if (!apiUrl) return OFFLINE;
      // Sem cabeçalhos próprios, para o navegador não mandar antes um pedido de permissão (`OPTIONS`).
      const url = new URL(PLAYERS_PATH, apiUrl).href;
      const response = await request(url, { cache: 'no-store', signal });
      if (response.status === TOO_MANY_REQUESTS) return undefined;
      const players = response.ok ? parsePlayers(await response.json()) : undefined;
      return players ? { status: 'online', players } : OFFLINE;
    } catch {
      return OFFLINE;
    }
  }

  async function check() {
    const controller = new AbortController();
    // Um temporizador comum, e não `AbortSignal.timeout`: segue o relógio falso dos testes.
    const timeout = setTimeout(() => {
      controller.abort();
      settle(OFFLINE);
    }, PLAYERS_TIMEOUT_MS);
    const current = { controller, timeout };
    pending = current;
    const answer = await ask(controller.signal);
    if (pending === current) settle(answer ?? state);
  }

  function resume() {
    if (running || document.visibilityState === 'hidden') return;
    running = true;
    void check();
  }

  function pause() {
    running = false;
    clearTimeout(nextCheck);
    clearTimeout(pending?.timeout);
    pending?.controller.abort();
    pending = undefined;
  }

  const onVisibilityChange = () => (document.visibilityState === 'hidden' ? pause() : resume());

  // `pagehide` e `pageshow`: sair pelo navegador e voltar com a página guardada como ficou. Se a
  // visibilidade também avisar, `running` evita uma segunda consulta.
  function start() {
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    resume();
  }

  function stop() {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', pause);
    window.removeEventListener('pageshow', resume);
    pause();
  }

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      if (listeners.size === 1) start();
      return () => {
        if (listeners.delete(listener) && listeners.size === 0) stop();
      };
    },
    getSnapshot: () => state,
    getServerSnapshot: () => CHECKING,
  };
}
