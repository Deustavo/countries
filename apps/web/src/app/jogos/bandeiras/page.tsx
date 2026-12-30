import type { Metadata } from 'next';
import { FlagQuizScreen } from '../../../flag-quiz-screen';
import { getGame } from '../../../games';
import { getFlagQuizCatalog } from './catalog';

const game = getGame('bandeiras');

export const metadata: Metadata = {
  title: game.title,
  description: game.description,
};

/** Começa direto uma rodada com a última configuração guardada. */
export default function FlagQuizPage() {
  return <FlagQuizScreen catalog={getFlagQuizCatalog()} startAt="round" />;
}
