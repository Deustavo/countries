import type { MatchGame } from '@countries/game-kit/online';
import { applyLocally } from './optimistic';
import type { MapAction, MapCurrentQuestion, Target } from './protocol';

/** Fila do mapa na API; as bandeiras usam `/queue/flags`. */
export const MAP_QUEUE_PATH = '/queue/map';
/** Onde a aba guarda o acesso à partida do mapa; as bandeiras usam outra chave. */
export const MAP_TICKET_KEY = 'countries:map-globe:match';

/** O que o `MatchClient` do `game-kit` precisa saber do mapa. */
export const MAP_MATCH: MatchGame<MapCurrentQuestion, Target, MapAction> = {
  queuePath: MAP_QUEUE_PATH,
  ticketKey: MAP_TICKET_KEY,
  applyLocally,
};
