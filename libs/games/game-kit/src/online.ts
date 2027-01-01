/**
 * Entrada `@countries/game-kit/online`: o modo online comum aos jogos (conexão, telas de espera, partida e
 * resultado). Separada para o jogo sozinho não a baixar; importe-a só das páginas online. O contrato sem
 * React fica em `@countries/game-kit/online/protocol`, e a API falsa dos testes, em
 * `@countries/game-kit/online/testing`.
 */
export * from './lib/online/protocol';
export {
  CONFIRM_MS,
  GIVE_UP_MS,
  GIVE_UP_PLAYING_MS,
  MatchClient,
  MAX_PENDING,
  MAX_SEARCH_MS,
  SLOW_SEARCH_MS,
  socketUrl,
} from './lib/online/match-client';
export type {
  AnsweredQuestion,
  MatchClientOptions,
  MatchGame,
  MatchSocket,
  OnlineState,
  StateReason,
  TicketStorage,
} from './lib/online/match-client';
export { useMatch, useNow } from './lib/online/useMatch';
export {
  MatchCountdown,
  MatchHeader,
  MatchStanding,
  OnlineMatch,
  ReconnectingNotice,
} from './lib/online/OnlineMatch';
export type {
  MatchHeaderProps,
  MatchStandingProps,
  OnlineMatchProps,
  OnlineQuestionProps,
} from './lib/online/OnlineMatch';
export {
  finishMessage,
  formatPoints,
  matchPosition,
  ONLINE_TEXTS,
  outcomeTitle,
  unavailableText,
} from './lib/online/messages';
