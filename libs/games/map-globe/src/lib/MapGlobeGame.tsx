'use client';

import { flagUrl } from '@countries/countries';
import {
  attemptLimit,
  browserStorage,
  type ConfigStorage,
  customize,
  DEFAULT_SETTINGS,
  effectiveRoundSize,
  ExitLink,
  exitLinkHandler,
  GameSheet,
  type PoolCountry,
  type Rng,
  selectPool,
  useScreenChange,
} from '@countries/game-kit';
import { Button, buttonClasses, cx, ResultSummary } from '@countries/ui';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  activeConfig,
  canStart,
  globeCatalog,
  loadSettings,
  type MapSettings,
  saveSettings,
  selectDifficulty,
} from './config';
import { GlobeRound } from './GlobeRound';
import { GlobeScreen } from './GlobeScreen';
import { MapGlobeSetup } from './MapGlobeSetup';
import { createRound, nextEndless } from './round';
import { correctCount, initialRoundState, roundReducer, wrongCountries } from './round-state';

export type MapGlobeGameProps = {
  /** Catálogo do site; o que não existe no globo é deixado de fora aqui. */
  catalog: readonly PoolCountry[];
  /** Fonte de aleatoriedade; injete `seededRng(n)` em testes e stories. */
  rng?: Rng;
  /** Para onde o botão "×" (sair) leva. */
  exitHref?: string;
  /** Onde lembrar a configuração; padrão `window.localStorage`. */
  storage?: ConfigStorage;
  /**
   * Por onde o jogo começa: na configuração (padrão) ou direto numa rodada com a última configuração
   * guardada. Se ela tiver países de menos, abre a configuração.
   */
  startAt?: 'setup' | 'round';
  /** Vai para `exitHref` depois que a tela desce; padrão: carrega a página. Injete em testes. */
  navigate?: (href: string) => void;
  /** Chamado quando o usuário troca entre a configuração e a rodada. */
  onScreenChange?: (screen: 'setup' | 'round') => void;
  worldUrl?: string;
};

function loadPage(href: string) {
  window.location.assign(href);
}

/** Jogo "Países no mapa": configuração (`setup`) e rodada (`playing`), com o resultado. */
export function MapGlobeGame({
  catalog: fullCatalog,
  rng = Math.random,
  exitHref = '/',
  storage,
  startAt = 'setup',
  navigate = loadPage,
  onScreenChange,
  worldUrl,
}: MapGlobeGameProps) {
  const catalog = useMemo(() => globeCatalog(fullCatalog), [fullCatalog]);
  const [phase, setPhase] = useState<'loading' | 'setup' | 'playing'>('loading');
  const [settings, setSettings] = useState<MapSettings>(DEFAULT_SETTINGS);
  const config = useMemo(() => activeConfig(settings, catalog), [settings, catalog]);
  const pool = useMemo(() => selectPool(catalog, config), [catalog, config]);
  const codes = useMemo(() => pool.map((c) => c.code), [pool]);
  /** Se a configuração foi reaberta pelo resultado (para levar o foco ao título). */
  const [returnedToSetup, setReturnedToSetup] = useState(false);
  const [state, dispatch] = useReducer(roundReducer, initialRoundState);
  const { closing, onClosed, screenKey, closeThen, closeAndLeave } = useScreenChange();
  const resultRef = useRef<HTMLHeadingElement>(null);
  const storageRef = useRef<ConfigStorage | undefined>(undefined);

  const deal = useCallback(
    (roundSettings: MapSettings) => {
      const roundConfig = activeConfig(roundSettings, catalog);
      const roundPool = selectPool(catalog, roundConfig);
      dispatch({
        type: 'restart',
        questions:
          roundConfig.size === 'endless'
            ? [nextEndless(roundPool, [], rng)]
            : createRound(roundPool, rng, effectiveRoundSize(roundConfig, roundPool.length)),
        maxAttempts: attemptLimit(roundConfig),
      });
    },
    [catalog, rng],
  );

  // A configuração guardada e o sorteio só existem no cliente: o HTML do servidor mostra o
  // carregamento, e os dois nunca divergem.
  useEffect(() => {
    storageRef.current = storage ?? browserStorage();
    const loaded = loadSettings(storageRef.current, new Set(catalog.map((c) => c.code)));
    setSettings(loaded);
    if (
      startAt === 'round' &&
      canStart(selectPool(catalog, activeConfig(loaded, catalog)).length)
    ) {
      deal(loaded);
      setPhase('playing');
    } else {
      setPhase('setup');
    }
  }, [storage, startAt, catalog, deal]);

  // No fim da rodada, "Continuar" some com o foco: ele vai para o título do resultado.
  useEffect(() => {
    if (phase === 'playing' && state.status === 'finished')
      resultRef.current?.focus({ preventScroll: true });
  }, [phase, state.status]);

  const exit = () => closeAndLeave(() => navigate(exitHref));

  const start = () => {
    saveSettings(storageRef.current, settings);
    closeThen(() => {
      deal(settings);
      setPhase('playing');
      onScreenChange?.('round');
    });
  };

  const changeConfig = () =>
    closeThen(() => {
      setReturnedToSetup(true);
      setPhase('setup');
      onScreenChange?.('setup');
    });

  // A configuração não muda durante a rodada: ela diz se a rodada em andamento é infinita.
  const endless = config.size === 'endless';

  const advance = () => {
    if (state.status !== 'feedback') return;
    if (endless) {
      dispatch({ type: 'continue', more: [nextEndless(pool, state.questions, rng)] });
    } else if (state.index === state.questions.length - 1) {
      // O resultado é outra tela: a do globo desce antes.
      closeThen(() => dispatch({ type: 'continue' }));
    } else {
      dispatch({ type: 'continue' });
    }
  };

  const sheet = (spread: boolean, content: ReactNode) => (
    <GameSheet key={screenKey} spread={spread} closing={closing} onClosed={onClosed}>
      {content}
    </GameSheet>
  );

  if (phase === 'setup') {
    return sheet(
      false,
      <MapGlobeSetup
        catalog={catalog}
        config={config}
        onChange={(edited) => setSettings(customize(edited))}
        difficulty={settings.difficulty}
        onDifficultyChange={(difficulty) =>
          setSettings(selectDifficulty(settings, difficulty, catalog))
        }
        onStart={start}
        exitHref={exitHref}
        onExit={exit}
        focusHeadingOnMount={returnedToSetup}
      />,
    );
  }

  if (phase === 'loading' && startAt === 'setup') return sheet(false, <LoadingSetup />);

  if (state.status === 'finished') {
    return sheet(
      true,
      <>
        <header className="px-4 pt-3 md:px-6 md:pt-5 lg:px-10">
          <ExitLink href={exitHref} label="Sair da rodada" onExit={exit} />
        </header>
        <main className="flex flex-1 flex-col px-4 pt-4 pb-8 md:justify-center md:px-8 lg:px-20">
          <h1 ref={resultRef} tabIndex={-1} className="sr-only">
            Resultado da rodada de países no mapa
          </h1>
          <ResultSummary
            correct={correctCount(state.answers)}
            total={state.answers.length}
            mistakes={wrongCountries(state.answers).map((c) => ({
              id: c.code,
              imageSrc: flagUrl(c.code),
              label: c.name,
            }))}
            actions={
              <>
                <Button fullWidth onClick={() => closeThen(() => deal(settings))}>
                  Jogar novamente
                </Button>
                <Button variant="secondary" fullWidth onClick={changeConfig}>
                  Mudar configuração
                </Button>
                <a
                  href={exitHref}
                  onClick={exitLinkHandler(exit)}
                  className={buttonClasses({ variant: 'secondary', fullWidth: true })}
                >
                  Voltar ao início
                </a>
              </>
            }
          />
        </main>
      </>,
    );
  }

  // O mesmo elemento no carregamento e na rodada: a tela só sobe uma vez.
  return (
    <GlobeScreen key={screenKey} closing={closing} onClosed={onClosed}>
      {state.status === 'loading' ? (
        <main
          aria-busy="true"
          aria-label="Preparando o jogo"
          className="grid flex-1 place-items-center flat:col-span-2 flat:row-span-3"
        >
          <p>Carregando o globo…</p>
        </main>
      ) : (
        <GlobeRound
          state={state}
          dispatch={dispatch}
          codes={codes}
          prompt={config.prompt}
          endless={endless}
          onContinue={advance}
          onFinish={() => closeThen(() => dispatch({ type: 'finish' }))}
          onExit={exit}
          worldUrl={worldUrl}
        />
      )}
    </GlobeScreen>
  );
}

const SKELETON = 'rounded-button bg-line/50 motion-safe:animate-pulse';

function LoadingSetup() {
  return (
    <main
      aria-busy="true"
      aria-label="Preparando o jogo"
      className="flex flex-1 flex-col gap-8 px-4 py-6 md:px-10 md:py-8"
    >
      <div className={cx('h-9 w-2/3', SKELETON)} />
      <div className={cx('h-32', SKELETON)} />
    </main>
  );
}
