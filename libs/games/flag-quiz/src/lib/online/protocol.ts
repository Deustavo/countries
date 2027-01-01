/**
 * Contrato do modo online das bandeiras. O comum a todos os jogos (fila, erros, prazos, a forma da
 * partida) está em `@countries/game-kit/online/protocol` e é reexportado daqui, para o resto do jogo
 * importar tudo de um lugar só; este arquivo fixa só o que é das bandeiras. A API (repositório
 * `countries-api`) copia os dois arquivos com `npm run sync:game`. Só tipos e constantes, sem React.
 * O JSON trocado com a API é o mesmo de antes da divisão: mudança incompatível, suba `PROTOCOL_VERSION`
 * e publique a API antes do site.
 */
import type {
  MatchClientMessage as GenericMatchClientMessage,
  MatchServerMessage as GenericMatchServerMessage,
  MatchView as GenericMatchView,
  OwnProgress as GenericOwnProgress,
  PlayerMessage as GenericPlayerMessage,
} from '@countries/game-kit/online/protocol';
import type { Question, QuizCountry } from '../round';
import type { AnswerAction, AnswerRecord, PairsProgress } from '../round-state';

export {
  COUNTDOWN_MS,
  MATCH_DURATION_MS,
  MATCH_SIZE,
  PING,
  PING_INTERVAL_MS,
  PONG,
  PROTOCOL_VERSION,
  SILENCE_LIMIT_MS,
} from '@countries/game-kit/online/protocol';
export type {
  ErrorCode,
  ErrorMessage,
  FinalScore,
  FinishReason,
  MatchOutcome,
  MatchTicket,
  OpponentStatus,
  QueueClientMessage,
  QueueServerMessage,
} from '@countries/game-kit/online/protocol';

/** Maior texto aceito em `submit-text`. */
export const MAX_TEXT_LENGTH = 100;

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

/** Ação do jogador numa pergunta das bandeiras, ou "Continuar". Detalhes no tipo comum. */
export type PlayerMessage = GenericPlayerMessage<AnswerAction>;

/** `/matches/:id`: do site para a API. A primeira mensagem é sempre `join`. */
export type MatchClientMessage = GenericMatchClientMessage<AnswerAction>;

export type OwnProgress = GenericOwnProgress<CurrentQuestion, Question>;

/** A partida vista por um jogador; na revisão, cada erro é o país da bandeira errada. */
export type MatchView = GenericMatchView<CurrentQuestion, Question, QuizCountry>;

/** `/matches/:id`: da API para o site. O estado vai sempre inteiro. */
export type MatchServerMessage = GenericMatchServerMessage<CurrentQuestion, Question, QuizCountry>;
