import type { Metadata } from 'next';
import { getGame } from '../../../games';
import { MapGlobeScreen } from '../../../map-globe-screen';
import { getMapGlobeCatalog } from './catalog';

const game = getGame('mapa');

export const metadata: Metadata = { title: game.title, description: game.description };

/** Começa direto uma rodada com a última configuração guardada. */
export default function MapGlobePage() {
  return <MapGlobeScreen catalog={getMapGlobeCatalog()} startAt="round" />;
}
