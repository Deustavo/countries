'use client';

import { FlagQuizGame, type FlagQuizGameProps } from '@countries/flag-quiz';
import { getGame } from './games';
import { pageTitle } from './site';

const game = getGame('bandeiras');

/** Endereço e título de cada tela, iguais aos das páginas em `app/jogos/bandeiras`. */
const routes = {
  round: { href: '/jogos/bandeiras', title: game.title },
  setup: { href: '/jogos/bandeiras/configurar', title: `Configurar ${game.title}` },
};

/**
 * Deixa o endereço e o título da aba iguais aos da rota da tela aberta, sem carregar outra página:
 * a rodada continua com a configuração em memória, mesmo sem `localStorage`. Substitui a entrada do
 * histórico, porque voltar no navegador não troca a tela do jogo.
 */
function showRoute(screen: keyof typeof routes) {
  const { href, title } = routes[screen];
  window.history.replaceState(null, '', href);
  document.title = pageTitle(title);
}

/** Jogo de bandeiras das duas rotas: `startAt` diz em qual tela ele abre. */
export function FlagQuizScreen(props: Pick<FlagQuizGameProps, 'catalog' | 'startAt'>) {
  return <FlagQuizGame {...props} exitHref="/" onScreenChange={showRoute} />;
}
