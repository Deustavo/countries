/**
 * Contrato do modo online comum a todos os jogos: fila, erros, sinal de vida, prazos e a forma da
 * partida. A API (repositório `countries-api`) copia este arquivo com `npm run sync:game` e o lê pelo
 * mesmo caminho, `@countries/game-kit/online/protocol`. Só tipos e constantes, sem React e sem importar
 * nenhum jogo: o que muda de um jogo para outro (a ação, a pergunta atual e os erros do resultado) entra
 * pelos parâmetros dos tipos genéricos, e cada jogo fixa os seus no próprio `online/protocol.ts`.
 * Mudança incompatível: suba `PROTOCOL_VERSION` e publique a API antes do site.
 */

export const PROTOCOL_VERSION = 1;

/** Perguntas de uma partida. */
export const MATCH_SIZE = 10;
export const MATCH_DURATION_MS = 2 * 60_000;
export const COUNTDOWN_MS = 3_000;

/** Sinal de vida: o site manda `PING`, e a API responde `PONG`. Fora do JSON, para não acordar a API. */
export const PING = 'ping';
export const PONG = 'pong';
export const PING_INTERVAL_MS = 10_000;
/** Sem sinal por este tempo, os dois lados dão a conexão por perdida. */
export const SILENCE_LIMIT_MS = 25_000;

/** O que dá acesso ao lugar de um jogador. A credencial é secreta: nunca a ponha num endereço. */
export type MatchTicket = { matchId: string; credential: string };

/** Consulta de quantas pessoas procuram ou jogam uma partida agora (`GET`, pública). */
export const PLAYERS_PATH = '/players';

/** Resposta de `PLAYERS_PATH`: pessoas por jogo, pelo nome do jogo na API (ex.: `flags`, `map`). */
export type PlayersResponse = { players: Record<string, number> };

export type ErrorCode =
  | 'match-not-found'
  | 'rate-limited'
  | 'invalid-message'
  | 'outdated-client'
  /** O mesmo jogador abriu a partida em outra aba. */
  | 'replaced'
  | 'unavailable';

export type ErrorMessage = { type: 'error'; code: ErrorCode };

/** Fila (`/queue` e as filas de cada jogo): do site para a API. */
export type QueueClientMessage = {
  type: 'search';
  version: number;
  /** Lugar na partida que se desfez antes de começar: dá direito à frente da fila. */
  returning?: MatchTicket;
};

/** Fila: da API para o site. */
export type QueueServerMessage =
  { type: 'searching' } | ({ type: 'matched' } & MatchTicket) | ErrorMessage;

/**
 * Ação do jogador na pergunta `question` (posição, a partir de 0); se não for a atual, é ignorada.
 * `id` cresce a cada ação da partida, a partir de 1. O site aplica a ação na hora e, depois de uma
 * queda, reenvia as que não foram confirmadas; a API ignora as que já tratou. Sem `id`, sempre trata.
 * `Action` é a ação do jogo (responder, chutar um país...); `continue` passa para a próxima pergunta em
 * todos eles.
 */
export type PlayerMessage<Action> = { question: number; id?: number } & (
  { type: 'answer'; action: Action } | { type: 'continue' }
);

/** `/matches/:id`: do site para a API. A primeira mensagem é sempre `join`. */
export type MatchClientMessage<Action> =
  { type: 'join'; version: number; credential: string } | PlayerMessage<Action> | { type: 'leave' };

/**
 * Andamento do próprio jogador. `Current` é a pergunta atual com o estado dela, e `Question` é a
 * pergunta sem estado, como chega em `next`; os dois mudam de um jogo para outro.
 */
export type OwnProgress<Current, Question> = {
  /** Posição da pergunta atual, a partir de 0. */
  index: number;
  points: number;
  /** Acerto ou erro de cada pergunta respondida. */
  results: boolean[];
  /** `null` depois da última pergunta. */
  current: Current | null;
  /** A próxima pergunta, para "Continuar" não esperar a rede. Só depois de responder à atual. */
  next: Question | null;
  /** `id` da última ação tratada pela API; 0 se nenhuma. */
  handled: number;
};

/** Tudo o que se sabe do adversário antes do fim. Não acrescente acertos nem pontos. */
export type OpponentStatus = { index: number; done: boolean; connected: boolean };

export type FinalScore = { points: number; correct: number };

export type MatchOutcome = 'win' | 'lose' | 'draw';
export type FinishReason = 'completed' | 'time' | 'abandoned';

/**
 * A partida vista por um jogador. `remainingMs` conta do envio, e não de um horário. `Mistake` é como o
 * jogo descreve cada pergunta errada na revisão do resultado.
 */
export type MatchView<Current, Question, Mistake> =
  | { phase: 'connecting' }
  | { phase: 'countdown'; remainingMs: number }
  | {
      phase: 'playing';
      remainingMs: number;
      you: OwnProgress<Current, Question>;
      opponent: OpponentStatus;
    }
  | {
      phase: 'finished';
      reason: FinishReason;
      outcome: MatchOutcome;
      you: FinalScore & { mistakes: Mistake[] };
      opponent: FinalScore;
    }
  /** Desfeita antes de começar. */
  | { phase: 'cancelled' };

/** `/matches/:id`: da API para o site. O estado vai sempre inteiro. */
export type MatchServerMessage<Current, Question, Mistake> =
  { type: 'state'; view: MatchView<Current, Question, Mistake> } | ErrorMessage;
