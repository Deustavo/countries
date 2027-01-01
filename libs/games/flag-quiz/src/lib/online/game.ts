import type { MatchGame } from '@countries/game-kit/online';
import type { Question } from '../round';
import type { AnswerAction } from '../round-state';
import { applyLocally } from './optimistic';
import { type CurrentQuestion, MAX_TEXT_LENGTH } from './protocol';

/** Fila das bandeiras na API; cada jogo tem a sua (o mapa usa `/queue/map`). */
export const FLAG_QUEUE_PATH = '/queue/flags';
/** Onde a aba guarda o acesso à partida de bandeiras; o mapa usa outra chave. */
export const FLAG_TICKET_KEY = 'countries:flag-quiz:match';

/** O que o `MatchClient` do `game-kit` precisa saber das bandeiras. */
export const FLAG_MATCH: MatchGame<CurrentQuestion, Question, AnswerAction> = {
  queuePath: FLAG_QUEUE_PATH,
  ticketKey: FLAG_TICKET_KEY,
  applyLocally,
  // Corta o nome escrito no tamanho que a API aceita.
  prepareAction: (action) =>
    action.type === 'submit-text'
      ? { ...action, text: action.text.slice(0, MAX_TEXT_LENGTH) }
      : action,
};
