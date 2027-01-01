'use client';

import { flagUrl, getCountries } from '@countries/countries';
import { type MatchSocket, OnlineMatch, type TicketStorage } from '@countries/game-kit/online';
import { useEffect, useMemo } from 'react';
import { matchPool } from '../config';
import { preloadGlobe, WORLD_URL } from '../Globe';
import { GLOBE_COLUMN } from '../GlobeRound';
import { MAP_MATCH } from './game';
import { MapOnlineQuestion } from './MapOnlineQuestion';
import { MAP_CODE_LABEL, MAP_MATCH_RULES, MAP_REVIEW_EMPTY } from './messages';
import type { Target } from './protocol';

export type MapOnlineMatchProps = {
  /** Endereço da API de partidas; sem ele, a tela diz que o modo online está indisponível. */
  apiUrl?: string;
  /** Para onde sair leva. */
  exitHref?: string;
  /** Para onde "Jogar sozinho" leva. */
  soloHref: string;
  /** Padrão: carrega a página. Injete em testes. */
  navigate?: (href: string) => void;
  /** Padrão: recarrega a página. Injete em testes. */
  reload?: () => void;
  /** Padrão: `window.sessionStorage`. */
  storage?: TicketStorage;
  /** Padrão: `WebSocket`. Injete um falso em testes e stories. */
  createSocket?: (url: string) => MatchSocket;
  /** Endereço do mapa do globo; padrão `/globe/world.json`. */
  worldUrl?: string;
};

/** Cada país errado na revisão do resultado: bandeira e nome. */
export const mapMistakeItem = (country: Target) => ({
  id: country.code,
  imageSrc: flagUrl(country.code),
  label: country.name,
});

/**
 * Montado na contagem, depois de formada a dupla: começa a baixar o three.js e o mapa, para o globo
 * aparecer logo na primeira pergunta. Na busca, nada disso é baixado.
 */
function PreloadGlobe({ worldUrl }: { worldUrl: string }) {
  useEffect(() => preloadGlobe(worldUrl), [worldUrl]);
  return null;
}

/**
 * Partida online de "Países no mapa": o `OnlineMatch` do `game-kit` (busca, contagem, cronômetro,
 * resultado) em tela cheia, com a pergunta no globo do jogo sozinho.
 */
export function MapOnlineMatch({ worldUrl = WORLD_URL, ...props }: MapOnlineMatchProps) {
  const codes = useMemo(() => matchPool(getCountries()).map((c) => c.code), []);
  return (
    <OnlineMatch
      {...props}
      game={MAP_MATCH}
      layout="full"
      rules={MAP_MATCH_RULES}
      reviewEmptyMessage={MAP_REVIEW_EMPTY}
      codeLabel={MAP_CODE_LABEL}
      headerClassName={GLOBE_COLUMN}
      mistakeItem={mapMistakeItem}
      preparing={<PreloadGlobe worldUrl={worldUrl} />}
      renderQuestion={(question) => (
        <MapOnlineQuestion {...question} codes={codes} worldUrl={worldUrl} />
      )}
    />
  );
}
