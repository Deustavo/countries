/**
 * Registro dos jogos do site. A página inicial mostra um cartão por item, na ordem.
 * Para adicionar um jogo, veja apps/web/AGENTS.md.
 */
type GameInfo = {
  /** Segmento da rota: /jogos/<slug> */
  slug: string;
  title: string;
  /** Usada nos metadados da página do jogo. O cartão só a mostra nos jogos com `comingSoon`. */
  description: string;
};

export type PlayableGame = GameInfo & {
  comingSoon?: false;
  /** Códigos das 4 bandeiras mostradas na ilustração do cartão. */
  previewFlags: string[];
  /** Se tem tela de configuração em /jogos/<slug>/configurar; o cartão mostra a engrenagem. */
  configurable?: boolean;
  /** Se o botão "Jogar" mostra, numa segunda linha, a dificuldade guardada do jogo de bandeiras. */
  showsDifficulty?: boolean;
};

/** Jogo anunciado que ainda não existe: sem rota, aparece inativo, com "Em breve". */
export type ComingSoonGame = GameInfo & { comingSoon: true };

export type GameEntry = PlayableGame | ComingSoonGame;

export const games: GameEntry[] = [
  {
    slug: 'bandeiras',
    title: 'Bandeiras do mundo',
    description:
      'Reconheça bandeiras, escreva nomes e ligue os pares. Escolha os tipos de pergunta e os continentes.',
    previewFlags: ['br', 'jp', 'ke', 'gb-sct'],
    configurable: true,
    showsDifficulty: true,
  },
  {
    slug: 'mapa',
    title: 'Países no mapa',
    description: 'Encontre cada país no mapa do mundo.',
    comingSoon: true,
  },
];

export function gameHref(game: PlayableGame): string {
  return `/jogos/${game.slug}`;
}

/** Endereço da tela de configuração, para jogos com `configurable`. */
export function gameSettingsHref(game: PlayableGame): string {
  return `${gameHref(game)}/configurar`;
}

export function getGame(slug: string): GameEntry {
  const game = games.find((g) => g.slug === slug);
  if (!game) throw new Error(`Jogo não registrado: ${slug}`);
  return game;
}
