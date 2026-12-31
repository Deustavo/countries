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
import {
  type GameEntry,
  gameHref,
  gameOnlineHref,
  games,
  gameSettingsHref,
  type PlayableGame,
} from '../games';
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

/**
 * Sem descrição, a ilustração ocupa o que sobra do quadrado: a largura do cartão (`cqw`) menos a
 * altura do título, dos botões e dos espaços.
 */
function illustrationSize(game: GameEntry) {
  if (game.comingSoon) return 'size-28 sm:size-24 min-[56rem]:size-36';
  // A segunda linha de botões tira mais altura; em cartões estreitos, o cartão cresce.
  return game.online ? 'size-[max(7rem,100cqw-11.5rem)]' : 'size-[calc(100cqw-7.5rem)]';
}

function GameListCard({ game }: { game: GameEntry }) {
  return (
    <GameCard
      title={game.title}
      description={game.comingSoon ? game.description : undefined}
      inactive={game.comingSoon}
      illustration={
        <div className={cx('relative grid place-items-center', illustrationSize(game))}>
          <Guilloche variant="crest" className="absolute inset-0 size-full" />
          {game.comingSoon ? (
            <MapIcon className="relative size-1/2" />
          ) : 'image' in game.preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- SVG estático pequeno
            <img src={game.preview.image} alt="" className="relative w-full" />
          ) : (
            <div className="relative grid w-2/3 grid-cols-2 gap-1">
              {game.preview.flags.map((code) => (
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
  const play = game.online ? 'Jogar sozinho' : 'Jogar';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <LeaveLink
          href={gameHref(game)}
          className={cx(
            buttonClasses({ shape: game.showsDifficulty ? 'stacked' : 'default' }),
            'flex-1',
          )}
          aria-label={`${play} ${game.title}`}
          aria-describedby={game.showsDifficulty ? difficultyId : undefined}
        >
          {play}
          {game.showsDifficulty && <DifficultyCaption id={difficultyId} slug={game.slug} />}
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
      {game.online && (
        <LeaveLink
          href={gameOnlineHref(game)}
          // Quem joga sozinho não baixa o modo online.
          prefetch={false}
          className={buttonClasses({ variant: 'secondary', fullWidth: true })}
          aria-label={`Jogar online ${game.title}`}
        >
          Jogar online
        </LeaveLink>
      )}
    </div>
  );
}
