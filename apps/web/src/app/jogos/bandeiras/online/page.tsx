import { OnlineMatch } from '@countries/flag-quiz/online';
import type { Metadata } from 'next';
import { gameHref, getPlayableGame } from '../../../../games';
import { getFlagQuizCatalog } from '../catalog';

const game = getPlayableGame('bandeiras');

export const metadata: Metadata = {
  title: `${game.title} online`,
  description: 'Dispute com outra pessoa quem reconhece mais bandeiras em 2 minutos.',
};

/** Abre já procurando adversário. */
export default function OnlineFlagQuizPage() {
  return (
    <OnlineMatch
      catalog={getFlagQuizCatalog()}
      apiUrl={process.env.NEXT_PUBLIC_MATCH_API_URL}
      soloHref={gameHref(game)}
    />
  );
}
