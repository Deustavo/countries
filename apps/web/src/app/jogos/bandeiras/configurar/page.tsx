import { FlagQuizGame } from '@countries/flag-quiz';
import type { Metadata } from 'next';
import { getGame } from '../../../../games';
import { getFlagQuizCatalog } from '../catalog';

const game = getGame('bandeiras');

export const metadata: Metadata = {
  title: `Configurar ${game.title} — Países`,
  description: `Escolha os continentes, as bandeiras e o tamanho da rodada de ${game.title}.`,
};

/** Abre na configuração da rodada; "Começar" joga nesta mesma página. */
export default function FlagQuizSetupPage() {
  return <FlagQuizGame catalog={getFlagQuizCatalog()} startAt="setup" exitHref="/" />;
}
