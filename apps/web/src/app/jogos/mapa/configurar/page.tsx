import type { Metadata } from 'next';
import { settingsTitle } from '../../../../game-routes';
import { getPlayableGame } from '../../../../games';
import { MapGlobeScreen } from '../../../../map-globe-screen';
import { getMapGlobeCatalog } from '../catalog';

const game = getPlayableGame('mapa');

export const metadata: Metadata = {
  title: settingsTitle(game),
  description: `Escolha os continentes, os países e o tamanho da rodada de ${game.title}.`,
};

/** Abre na configuração da rodada; "Começar" abre a rodada e leva o endereço para `/jogos/mapa`. */
export default function MapGlobeSetupPage() {
  return <MapGlobeScreen catalog={getMapGlobeCatalog()} startAt="setup" />;
}
