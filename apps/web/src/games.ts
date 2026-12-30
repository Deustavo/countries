/**
 * Registro dos jogos do site. A página inicial mostra um cartão por item, na ordem.
 * Para adicionar um jogo, veja apps/web/AGENTS.md.
 */
export type GameEntry = {
  /** Segmento da rota: /jogos/<slug> */
  slug: string;
  title: string;
  description: string;
  /** Códigos de bandeiras mostradas na ilustração do cartão. */
  previewFlags: string[];
};

export const games: GameEntry[] = [
  {
    slug: 'bandeiras',
    title: 'Bandeiras',
    description:
      'Veja a bandeira e escolha o país certo. Escolha os continentes e o tamanho da rodada.',
    previewFlags: ['br', 'jp', 'ke', 'gb-sct'],
  },
];

export function gameHref(game: GameEntry): string {
  return `/jogos/${game.slug}`;
}

export function getGame(slug: string): GameEntry {
  const game = games.find((g) => g.slug === slug);
  if (!game) throw new Error(`Jogo não registrado: ${slug}`);
  return game;
}
