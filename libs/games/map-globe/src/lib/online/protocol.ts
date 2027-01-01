/**
 * Contrato do modo online de "Países no mapa". O comum a todos os jogos (fila, erros, prazos, a forma
 * da partida) está em `@countries/game-kit/online/protocol` e é reexportado daqui, para o resto do jogo
 * importar tudo de um lugar só; este arquivo fixa só o que é do mapa. A API (repositório
 * `countries-api`) copia os dois arquivos com `npm run sync:game`, junto com `config.ts`,
 * `round-state.ts` e o que eles importam. Só tipos e constantes: sem React, sem three.js e sem o mapa
 * (`geo.ts`). A seleção de um país não sai do navegador: só a resposta confirmada (`guess`) vai para a
 * API, e nomes não viajam do site para ela (a tela tira o nome do próprio mapa).
 * Mudança incompatível: suba `PROTOCOL_VERSION` e publique a API antes do site.
 */
import type {
  MatchClientMessage as GenericMatchClientMessage,
  MatchServerMessage as GenericMatchServerMessage,
  MatchView as GenericMatchView,
  OwnProgress as GenericOwnProgress,
  PlayerMessage as GenericPlayerMessage,
} from '@countries/game-kit/online/protocol';
import type { Target } from '../round-state';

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
export { MATCH_MAX_ATTEMPTS } from '../config';
export type { Target } from '../round-state';

/**
 * Ação do jogador numa pergunta do mapa. `guess` é a resposta confirmada, com o código do país
 * escolhido; tocar e trocar a seleção fica só na tela.
 */
export type MapAction = { type: 'guess'; code: string } | { type: 'give-up' };

/** Como acabou a pergunta atual. */
export type MapAnswer = {
  correct: boolean;
  /** Se acabou com "Não sei". */
  gaveUp: boolean;
  /** Códigos dos países errados confirmados, na ordem. */
  misses: string[];
};

/** Pergunta atual de um jogador e o andamento dela. */
export type MapCurrentQuestion = {
  /** País perguntado. */
  target: Target;
  attemptsLeft: number;
  /** Códigos dos países errados já confirmados; o nome, a tela tira do mapa. */
  misses: string[];
  /** `null` antes de a pergunta acabar. */
  answer: MapAnswer | null;
  /** Pontos da resposta; `null` até a API confirmar. */
  points: number | null;
};

/** Ação do jogador numa pergunta do mapa, ou "Continuar". Detalhes no tipo comum. */
export type MapPlayerMessage = GenericPlayerMessage<MapAction>;

/** `/matches/:id`: do site para a API. A primeira mensagem é sempre `join`. */
export type MapClientMessage = GenericMatchClientMessage<MapAction>;

/** Andamento do próprio jogador; `next` é o próximo país perguntado. */
export type MapOwnProgress = GenericOwnProgress<MapCurrentQuestion, Target>;

/** A partida vista por um jogador; na revisão, cada erro é o país perguntado. */
export type MapMatchView = GenericMatchView<MapCurrentQuestion, Target, Target>;

/** `/matches/:id`: da API para o site. O estado vai sempre inteiro. */
export type MapServerMessage = GenericMatchServerMessage<MapCurrentQuestion, Target, Target>;
