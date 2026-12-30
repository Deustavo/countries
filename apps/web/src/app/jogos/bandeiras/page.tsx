import { FlagQuizGame } from '@countries/flag-quiz';
import type { Metadata } from 'next';
import { getGame } from '../../../games';
import { getFlagQuizCatalog } from './catalog';

const game = getGame('bandeiras');

export const metadata: Metadata = {
  title: `${game.title} — Países`,
  description: game.description,
};

/** Começa direto uma rodada com a última configuração guardada. */
export default function FlagQuizPage() {
  return <FlagQuizGame catalog={getFlagQuizCatalog()} startAt="round" exitHref="/" />;
}
