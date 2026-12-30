'use client';

import { MapGlobeGame, type MapGlobeGameProps } from '@countries/map-globe';
import { showGameRoute } from './game-routes';
import { getPlayableGame } from './games';

const game = getPlayableGame('mapa');

/** Jogo do mapa das duas rotas: `startAt` diz em qual tela ele abre. */
export function MapGlobeScreen(props: Pick<MapGlobeGameProps, 'catalog' | 'startAt'>) {
  return (
    <MapGlobeGame
      {...props}
      exitHref="/"
      onScreenChange={(screen) => showGameRoute(game, screen)}
    />
  );
}
