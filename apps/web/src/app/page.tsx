import { flagUrl } from '@countries/countries';
import { buttonClasses, cx, GameCard, GearIcon, Guilloche, MapIcon } from '@countries/ui';
import Link from 'next/link';
import { DifficultyCaption } from '../difficulty';
import { type GameEntry, gameHref, games, gameSettingsHref, type PlayableGame } from '../games';
import { ThemeSwitcher } from '../theme';

/** O cabeçalho e o conteúdo usam a mesma largura e as mesmas margens laterais. */
const container = 'mx-auto w-full max-w-4xl px-4 md:px-7';

export default function HomePage() {
  return (
    <>
      <header className={cx(container, 'flex items-center gap-3 py-4')}>
        <span className="text-2xl font-bold">Countries</span>
        {/* A margem negativa alinha o ícone, e não a área de toque, à borda do conteúdo. */}
        <ThemeSwitcher className="-mr-2.5 ml-auto" />
      </header>

      <main className={cx(container, 'pt-6 pb-8 md:pt-12')}>
        <h1 className="text-[2.625rem] leading-none font-semibold text-balance md:text-5xl lg:text-6xl">
          Aprenda o mundo jogando
        </h1>
        <p className="mt-4 text-xl">Joguinhos para te ajudar a decorar os países</p>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-10">
          {games.map((game) => (
            <li key={game.slug} className="flex">
              <GameListCard game={game} />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

function GameListCard({ game }: { game: GameEntry }) {
  return (
    <GameCard
      title={game.title}
      description={game.description}
      inactive={game.comingSoon}
      illustration={
        <div className="relative grid size-28 place-items-center sm:size-24 min-[56rem]:size-36">
          <Guilloche variant="crest" className="absolute inset-0 size-full" />
          {game.comingSoon ? (
            <MapIcon className="relative size-14 sm:size-12 min-[56rem]:size-18" />
          ) : (
            <div className="relative grid w-19 grid-cols-2 gap-1 sm:w-16 min-[56rem]:w-24">
              {game.previewFlags.map((code) => (
                // eslint-disable-next-line @next/next/no-img-element -- SVG estático pequeno
                <img
                  key={code}
                  src={flagUrl(code)}
                  alt=""
                  className="aspect-4/3 w-full border border-line bg-white"
                />
              ))}
            </div>
          )}
        </div>
      }
      action={
        game.comingSoon ? (
          <p className="grid h-13 place-items-center font-bold">Em breve</p>
        ) : (
          <PlayActions game={game} />
        )
      }
    />
  );
}

function PlayActions({ game }: { game: PlayableGame }) {
  const difficultyId = `${game.slug}-dificuldade`;
  return (
    <div className="flex gap-3">
      <Link
        href={gameHref(game)}
        className={cx(
          buttonClasses({ shape: game.showsDifficulty ? 'stacked' : 'default' }),
          'flex-1',
        )}
        aria-label={`Jogar ${game.title}`}
        aria-describedby={game.showsDifficulty ? difficultyId : undefined}
      >
        Jogar
        {game.showsDifficulty && <DifficultyCaption id={difficultyId} />}
      </Link>
      {game.configurable && (
        <Link
          href={gameSettingsHref(game)}
          className={buttonClasses({ variant: 'secondary', shape: 'square' })}
          aria-label={`Configurar ${game.title}`}
        >
          <GearIcon />
        </Link>
      )}
    </div>
  );
}
