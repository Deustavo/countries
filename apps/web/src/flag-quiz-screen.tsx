'use client';

import { FlagQuizGame, type FlagQuizGameProps } from '@countries/flag-quiz';
import { showGameRoute } from './game-routes';
import { getPlayableGame } from './games';

const game = getPlayableGame('bandeiras');

/** Jogo de bandeiras das duas rotas: `startAt` diz em qual tela ele abre. */
export function FlagQuizScreen(props: Pick<FlagQuizGameProps, 'catalog' | 'startAt'>) {
  return (
    <FlagQuizGame
      {...props}
      exitHref="/"
      onScreenChange={(screen) => showGameRoute(game, screen)}
    />
  );
}
