/**
 * Contrato entre o site e a API de partidas (repositório `countries-api`), que copia este arquivo com
 * `npm run sync:game`. Só tipos e constantes, sem React. Mudança incompatível: suba
 * `PROTOCOL_VERSION` e publique a API antes do site.
 */
import type { Question, QuizCountry } from '../round';
import type { AnswerAction, AnswerRecord, PairsProgress } from '../round-state';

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

export type ErrorCode =
  | 'match-not-found'
  | 'rate-limited'
  | 'invalid-message'
  | 'outdated-client'
  /** O mesmo jogador abriu a partida em outra aba. */
  | 'replaced'
  | 'unavailable';

export type ErrorMessage = { type: 'error'; code: ErrorCode };

/** `/queue`: do site para a API. */
export type QueueClientMessage = {
  type: 'search';
  version: number;
  /** Lugar na partida que se desfez antes de começar: dá direito à frente da fila. */
  returning?: MatchTicket;
};

/** `/queue`: da API para o site. */
export type QueueServerMessage =
  { type: 'searching' } | ({ type: 'matched' } & MatchTicket) | ErrorMessage;

/**
 * Ação do jogador na pergunta `question` (posição, a partir de 0); se não for a atual, é ignorada.
 * `id` cresce a cada ação da partida, a partir de 1. O site aplica a ação na hora e, depois de uma
 * queda, reenvia as que não foram confirmadas; a API ignora as que já tratou. Sem `id`, sempre trata.
 */
export type PlayerMessage = { question: number; id?: number } & (
  { type: 'answer'; action: AnswerAction } | { type: 'continue' }
);

/** Maior texto aceito em `submit-text`. */
export const MAX_TEXT_LENGTH = 100;

/** `/matches/:id`: do site para a API. A primeira mensagem é sempre `join`. */
export type MatchClientMessage =
  { type: 'join'; version: number; credential: string } | PlayerMessage | { type: 'leave' };

/** Pergunta atual de um jogador e o andamento dela. */
export type CurrentQuestion = {
  question: Question;
  pairs: PairsProgress;
  attemptsLeft: number;
  /** Se já houve algum nome errado em "Escrever o nome". */
  missed: boolean;
  /** Os nomes errados já tentados. */
  misses: string[];
  answer: AnswerRecord | null;
  /** Pontos da resposta; `null` antes dela. */
  points: number | null;
};

export type OwnProgress = {
  /** Posição da pergunta atual, a partir de 0. */
  index: number;
  points: number;
  /** Acerto ou erro de cada pergunta respondida. */
  results: boolean[];
  /** `null` depois da última pergunta. */
  current: CurrentQuestion | null;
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

/** A partida vista por um jogador. `remainingMs` conta do envio, e não de um horário. */
export type MatchView =
  | { phase: 'connecting' }
  | { phase: 'countdown'; remainingMs: number }
  | { phase: 'playing'; remainingMs: number; you: OwnProgress; opponent: OpponentStatus }
  | {
      phase: 'finished';
      reason: FinishReason;
      outcome: MatchOutcome;
      you: FinalScore & { mistakes: QuizCountry[] };
      opponent: FinalScore;
    }
  /** Desfeita antes de começar. */
  | { phase: 'cancelled' };

/** `/matches/:id`: da API para o site. O estado vai sempre inteiro. */
export type MatchServerMessage = { type: 'state'; view: MatchView } | ErrorMessage;
