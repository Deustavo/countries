import { MapOnlineMatch } from '@countries/map-globe/online';
import type { Metadata } from 'next';
import { gameHref, getPlayableGame } from '../../../../games';

const game = getPlayableGame('mapa');

export const metadata: Metadata = {
  title: `${game.title} online`,
  description: 'Dispute com outra pessoa quem acha mais países no globo em 2 minutos.',
};

/** Abre já procurando adversário. */
export default function OnlineMapGlobePage() {
  return (
    <MapOnlineMatch apiUrl={process.env.NEXT_PUBLIC_MATCH_API_URL} soloHref={gameHref(game)} />
  );
}
