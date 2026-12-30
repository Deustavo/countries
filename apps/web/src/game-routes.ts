import { gameHref, gameSettingsHref, type PlayableGame } from './games';
import { pageTitle } from './site';

/** Título da página de configuração de um jogo, também usado nos metadados dela. */
export const settingsTitle = (game: PlayableGame) => `Configurar ${game.title}`;

/**
 * Deixa o endereço e o título da aba iguais aos da rota da tela aberta, sem carregar outra página:
 * a rodada continua com a configuração em memória, mesmo sem `localStorage`. Substitui a entrada do
 * histórico, porque voltar no navegador não troca a tela do jogo.
 */
export function showGameRoute(game: PlayableGame, screen: 'round' | 'setup') {
  const setup = screen === 'setup';
  window.history.replaceState(null, '', setup ? gameSettingsHref(game) : gameHref(game));
  document.title = pageTitle(setup ? settingsTitle(game) : game.title);
}
