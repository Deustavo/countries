import type { Metadata } from 'next';
import { FlagQuizScreen } from '../../../../flag-quiz-screen';
import { settingsTitle } from '../../../../game-routes';
import { getPlayableGame } from '../../../../games';
import { getFlagQuizCatalog } from '../catalog';

const game = getPlayableGame('bandeiras');

export const metadata: Metadata = {
  title: settingsTitle(game),
  description: `Escolha os continentes, as bandeiras e o tamanho da rodada de ${game.title}.`,
};

/** Abre na configuração da rodada; "Começar" abre a rodada e leva o endereço para `/jogos/bandeiras`. */
export default function FlagQuizSetupPage() {
  return <FlagQuizScreen catalog={getFlagQuizCatalog()} startAt="setup" />;
}
