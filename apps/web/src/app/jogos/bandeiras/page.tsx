import { getCountries } from '@countries/countries';
import { FlagQuizGame } from '@countries/flag-quiz';
import type { Metadata } from 'next';
import { getGame } from '../../../games';

const game = getGame('bandeiras');

export const metadata: Metadata = {
  title: `${game.title} — Países`,
  description: game.description,
};

export default function FlagQuizPage() {
  // Só o necessário para o jogo vai ao cliente.
  const catalog = getCountries().map(({ code, name, region, sovereign }) => ({
    code,
    name,
    region,
    sovereign,
  }));
  return <FlagQuizGame catalog={catalog} exitHref="/" />;
}
