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

/** Jogos com partidas online, pelo nome na API: as chaves da resposta de `/players`. */
export type OnlineGame = 'flags' | 'map';

export type PlayableGame = GameInfo & {
  comingSoon?: false;
  /** Ilustração do cartão: 4 bandeiras, pelos códigos, ou uma imagem de `public/`. */
  preview: { flags: string[] } | { image: string };
  /** Se tem tela de configuração em /jogos/<slug>/configurar; o cartão mostra a engrenagem. */
  configurable?: boolean;
  /**
   * Nome do jogo na API, se ele tem partidas online em /jogos/<slug>/online: o cartão mostra "Jogar
   * sozinho" e "Jogar online", este com os jogadores online desse jogo.
   */
  online?: OnlineGame;
  /** Se o botão "Jogar" mostra, numa segunda linha, a dificuldade guardada do jogo (`difficulty.tsx`). */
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
    preview: { flags: ['br', 'jp', 'ke', 'gb-sct'] },
    online: 'flags',
    configurable: true,
    showsDifficulty: true,
  },
  {
    slug: 'mapa',
    title: 'Países no mapa',
    description: 'Gire o globo e encontre cada país pela bandeira e pelo nome.',
    preview: { image: '/globe/world-map.svg' },
    online: 'map',
    configurable: true,
    showsDifficulty: true,
  },
];

export function gameHref(game: PlayableGame): string {
  return `/jogos/${game.slug}`;
}

/** Endereço da tela de configuração, para jogos com `configurable`. */
export function gameSettingsHref(game: PlayableGame): string {
  return `${gameHref(game)}/configurar`;
}

/** Endereço das partidas online, para jogos com `online`. */
export function gameOnlineHref(game: PlayableGame): string {
  return `${gameHref(game)}/online`;
}

export function getGame(slug: string): GameEntry {
  const game = games.find((g) => g.slug === slug);
  if (!game) throw new Error(`Jogo não registrado: ${slug}`);
  return game;
}

/** O jogo registrado com esse `slug`, que precisa ter rota. */
export function getPlayableGame(slug: string): PlayableGame {
  const game = getGame(slug);
  if (game.comingSoon) throw new Error(`Jogo ainda não disponível: ${slug}`);
  return game;
}
