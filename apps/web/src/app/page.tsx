import { flagUrl } from '@countries/countries';
import {
  buttonClasses,
  cx,
  GameCard,
  GearIcon,
  Guilloche,
  MapIcon,
  screenMotion,
} from '@countries/ui';
import type { CSSProperties } from 'react';
import { DifficultyCaption } from '../difficulty';
import { type GameEntry, gameHref, games, gameSettingsHref, type PlayableGame } from '../games';
import { HomeScreen, LeaveLink } from '../home-screen';
import { ThemeSwitcher } from '../theme';

/** O cabeçalho e o conteúdo usam a mesma largura e as mesmas margens laterais. */
const container = 'mx-auto w-full max-w-4xl px-4 md:px-7';

/** Cada elemento sobe ao abrir a página, um pouco depois do anterior (`riseOrder`). */
const rise = cx(
  screenMotion(),
  'motion-safe:starting:[translate:0_100dvh] motion-safe:delay-(--rise-delay)',
);
const riseOrder = (order: number) => ({ '--rise-delay': `${order * 60}ms` }) as CSSProperties;

export default function HomePage() {
  return (
    <HomeScreen>
      <header className={cx(container, 'flex items-center gap-3 py-4', rise)} style={riseOrder(0)}>
        <h1 className="text-2xl leading-none font-semibold min-[24rem]:text-3xl sm:text-5xl">
          Devorador de países
        </h1>
        {/* A margem negativa alinha o ícone, e não a área de toque, à borda do conteúdo. */}
        <ThemeSwitcher className="-mr-2.5 ml-auto" />
      </header>

      <main className={cx(container, 'pb-8')}>
        <p className={cx('text-xl', rise)} style={riseOrder(1)}>
          Joguinhos para te ajudar a decorar os países
        </p>

        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {games.map((game, index) => (
            <li key={game.slug} className={cx('flex', rise)} style={riseOrder(index + 2)}>
              <GameListCard game={game} />
            </li>
          ))}
        </ul>
      </main>
    </HomeScreen>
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
      <LeaveLink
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
      </LeaveLink>
      {game.configurable && (
        <LeaveLink
          href={gameSettingsHref(game)}
          className={buttonClasses({ variant: 'secondary', shape: 'square' })}
          aria-label={`Configurar ${game.title}`}
        >
          <GearIcon />
        </LeaveLink>
      )}
    </div>
  );
}
