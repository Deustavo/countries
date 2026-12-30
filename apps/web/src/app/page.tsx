import { flagUrl } from '@countries/countries';
import { buttonClasses, cx, GameCard, GearIcon } from '@countries/ui';
import Link from 'next/link';
import { gameHref, games, gameSettingsHref } from '../games';
import { ThemeSwitcher } from '../theme';

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b-2 border-line">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <span aria-hidden="true" className="text-3xl">
            🌍
          </span>
          <span className="text-2xl font-black tracking-tight text-success-ink">Países</span>
          <ThemeSwitcher className="ml-auto" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Aprenda o mundo jogando</h1>
        <p className="mt-2 text-lg text-muted">
          Jogos curtos para decorar países, bandeiras e muito mais.
        </p>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <li key={game.slug} className="flex">
              <GameCard
                className="w-full"
                title={game.title}
                description={game.description}
                illustration={
                  <div className="grid grid-cols-2 gap-2">
                    {game.previewFlags.map((code) => (
                      // eslint-disable-next-line @next/next/no-img-element -- SVG estático pequeno
                      <img
                        key={code}
                        src={flagUrl(code)}
                        alt=""
                        className="h-10 rounded-md border border-line bg-white"
                      />
                    ))}
                  </div>
                }
                action={
                  <div className="flex gap-3">
                    <Link
                      href={gameHref(game)}
                      className={cx(buttonClasses(), 'flex-1')}
                      aria-label={`Jogar ${game.title}`}
                    >
                      Jogar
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
                }
              />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
