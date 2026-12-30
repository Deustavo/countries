'use client';

import { flagUrl } from '@countries/countries';
import {
  Button,
  buttonClasses,
  CodeStrip,
  ConfirmDialog,
  cx,
  FeedbackPanel,
  ProgressBar,
  ResultSummary,
} from '@countries/ui';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { effectiveRoundSize, selectPool, startBlocker } from './config';
import { browserStorage, type ConfigStorage, loadSettings, saveSettings } from './config-storage';
import {
  activeConfig,
  customize,
  DEFAULT_SETTINGS,
  type QuizSettings,
  selectDifficulty,
  separatedLookalikes,
} from './difficulty';
import { EndlessHeader } from './EndlessHeader';
import { feedbackMessage } from './feedback-message';
import { FlagQuizSetup } from './FlagQuizSetup';
import { ExitButton, ExitLink, exitLinkHandler, GameSheet } from './GameSheet';
import { FlagToNameQuestion } from './questions/FlagToNameQuestion';
import {
  ANSWER_CELL,
  FLAG_WIDTH,
  PROMPT_CELL,
  QUESTION_GRID,
  SPREAD_COLUMNS,
} from './questions/layout';
import { MatchPairsQuestion } from './questions/MatchPairsQuestion';
import { NameToFlagQuestion } from './questions/NameToFlagQuestion';
import { TypeNameQuestion } from './questions/TypeNameQuestion';
import { createEndlessBlock, createRound, type Question, type QuizCountry } from './round';
import {
  answeredCount,
  attemptsLeft,
  correctCount,
  currentAnswer,
  currentQuestion,
  emptyPairs,
  initialRoundState,
  roundReducer,
  shortcutAction,
  totalQuestions,
  wrongAnswers,
} from './round-state';
import type { Rng } from './rng';

export type FlagQuizGameProps = {
  catalog: readonly QuizCountry[];
  /** Fonte de aleatoriedade; injete `seededRng(n)` em testes e stories. */
  rng?: Rng;
  /** Para onde o botão "×" (sair) leva. */
  exitHref?: string;
  /** Onde lembrar a configuração; padrão `window.localStorage`. Injete um armazenamento em memória em testes e stories. */
  storage?: ConfigStorage;
  /**
   * Por onde o jogo começa: na configuração (padrão) ou direto numa rodada com a última
   * configuração guardada. Se ela tiver bandeiras de menos, abre a configuração.
   */
  startAt?: 'setup' | 'round';
  /** Vai para `exitHref` depois que a folha desce; padrão: carrega a página. Injete em testes. */
  navigate?: (href: string) => void;
  /** Chamado quando o usuário troca de tela: "Começar" abre a rodada, e "Mudar configuração", a configuração. */
  onScreenChange?: (screen: 'setup' | 'round') => void;
};

type Phase = 'loading' | 'setup' | 'playing';

function loadPage(href: string) {
  window.location.assign(href);
}

/** Se o usuário está escrevendo: um campo só de leitura, já respondido, não conta. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (target instanceof HTMLInputElement && target.readOnly) return false;
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/**
 * Tela do jogo de bandeiras: configuração da rodada (`setup`) e a rodada (`playing`),
 * com feedback imediato e resultado. `startAt` define por qual das duas começa.
 */
export function FlagQuizGame({
  catalog,
  rng = Math.random,
  exitHref = '/',
  storage,
  startAt = 'setup',
  navigate = loadPage,
  onScreenChange,
}: FlagQuizGameProps) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [settings, setSettings] = useState<QuizSettings>(DEFAULT_SETTINGS);
  const config = useMemo(() => activeConfig(settings, catalog), [settings, catalog]);
  /** Se a configuração foi reaberta pelo resultado (para levar o foco ao título). */
  const [returnedToSetup, setReturnedToSetup] = useState(false);
  const [state, dispatch] = useReducer(roundReducer, initialRoundState);
  /** O que fazer quando a folha terminar de descer; enquanto existe, ela está fechando. */
  const [closing, setClosing] = useState<{ next: () => void; leaves: boolean } | null>(null);
  /** `key` da folha: uma nova folha é montada, e sobe, a cada tela aberta. */
  const [sheetKey, setSheetKey] = useState(0);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  /** Só existe em "Escrever o nome", e aí recebe o foco no lugar do título. */
  const fieldRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const storageRef = useRef<ConfigStorage | undefined>(undefined);
  const knownCodes = useMemo(() => new Set(catalog.map((c) => c.code)), [catalog]);

  const deal = useCallback(
    (roundSettings: QuizSettings) => {
      const roundConfig = activeConfig(roundSettings, catalog);
      const separate = separatedLookalikes(roundSettings.difficulty);
      const pool = selectPool(catalog, roundConfig);
      const types = roundConfig.questionTypes;
      dispatch({
        type: 'restart',
        questions:
          roundConfig.size === 'endless'
            ? createEndlessBlock(pool, rng, { types, separate })
            : createRound(pool, rng, {
                size: effectiveRoundSize(roundConfig, pool.length),
                types,
                separate,
              }),
        maxAttempts: roundConfig.maxAttempts === 'unlimited' ? Infinity : roundConfig.maxAttempts,
      });
    },
    [catalog, rng],
  );

  // Lê a configuração guardada (e, no início direto, sorteia a rodada) só no cliente,
  // depois de montar: o HTML do servidor mostra o esqueleto de carregamento e nunca diverge.
  useEffect(() => {
    const resolved = storage ?? browserStorage();
    storageRef.current = resolved;
    const loaded = loadSettings(resolved, knownCodes);
    setSettings(loaded);
    const loadedConfig = activeConfig(loaded, catalog);
    if (
      startAt === 'round' &&
      !startBlocker(loadedConfig, selectPool(catalog, loadedConfig).length)
    ) {
      deal(loaded);
      setPhase('playing');
    } else {
      setPhase('setup');
    }
  }, [storage, knownCodes, startAt, catalog, deal]);

  const openSheet = useCallback(() => {
    setClosing(null);
    setSheetKey((key) => key + 1);
    // A tela anterior pode ter ficado rolada (ex.: com a lista de bandeiras aberta).
    document.documentElement.scrollTop = 0;
  }, []);

  const onClosed = useCallback(() => {
    if (!closing) return;
    closing.next();
    // Ao sair do jogo, a folha fica embaixo até a outra página aparecer.
    if (!closing.leaves) openSheet();
  }, [closing, openSheet]);

  // Ao voltar pelo navegador, a página pode reaparecer como ficou, com a folha embaixo.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) openSheet();
    }
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [openSheet]);

  const closeThen = (next: () => void) => setClosing({ next, leaves: false });

  const exit = () => {
    setConfirmingExit(false);
    setClosing({ next: () => navigate(exitHref), leaves: true });
  };

  const newRound = () => closeThen(() => deal(settings));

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

  const question = currentQuestion(state);
  const answer = currentAnswer(state);
  const results = useMemo(
    () => (state.status === 'loading' ? [] : state.answers.map((a) => a.correct)),
    [state],
  );
  const open = state.status === 'answering' || state.status === 'feedback' ? state : undefined;
  const index = open?.index ?? -1;
  const pairs = open?.pairs ?? emptyPairs;

  // A configuração não muda durante a rodada: ela diz se a rodada em andamento é infinita.
  const endless = config.size === 'endless';

  /** Vai para a próxima pergunta; na rodada infinita, sorteia mais quando elas acabam. */
  const advance = useCallback(() => {
    if (state.status !== 'feedback') return;
    const { questions } = state;
    const more =
      endless && state.index === questions.length - 1
        ? createEndlessBlock(selectPool(catalog, config), rng, {
            types: config.questionTypes,
            previous: questions,
            separate: separatedLookalikes(settings.difficulty),
          })
        : undefined;
    dispatch({ type: 'continue', more });
  }, [state, endless, catalog, config, settings.difficulty, rng]);

  // A cada nova pergunta, leva o foco ao título para leitores de tela, ou ao campo de texto. Vale também para a
  // primeira: o botão que começou a rodada some, e no início direto a página acabou de abrir.
  useEffect(() => {
    // Na primeira, a folha ainda está subindo: rolar até o título tiraria a tela do lugar.
    if (phase === 'playing' && state.status === 'answering')
      (fieldRef.current ?? titleRef.current)?.focus({ preventScroll: index === 0 });
  }, [phase, index, state.status]);

  // No fim da rodada, "Continuar" some com o foco: ele vai para o título do resultado.
  useEffect(() => {
    if (phase === 'playing' && state.status === 'finished') resultRef.current?.focus();
  }, [phase, state.status]);

  // Atalhos: números respondem, conforme o tipo da pergunta; Enter continua após o feedback.
  useEffect(() => {
    // Com a janela de confirmação aberta ou a folha descendo, a rodada não responde.
    if (phase !== 'playing' || confirmingExit || closing) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;

      if (state.status === 'answering' && question) {
        const action = shortcutAction(question, event.key);
        if (action) {
          event.preventDefault();
          dispatch(action);
        }
      } else if (state.status === 'feedback' && event.key === 'Enter') {
        // Com o foco num botão, o Enter já aciona o próprio botão.
        if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)
          return;
        event.preventDefault();
        advance();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, state.status, question, confirmingExit, closing, advance]);

  // Todas as telas usam a mesma folha: ela só é remontada, e só sobe, quando `sheetKey` muda.
  const sheet = (spread: boolean, content: ReactNode) => (
    <GameSheet key={sheetKey} spread={spread} closing={closing !== null} onClosed={onClosed}>
      {content}
    </GameSheet>
  );

  if (phase === 'loading') {
    const spread = startAt === 'round';
    return sheet(spread, <LoadingContent spread={spread} />);
  }

  if (phase === 'setup') {
    return sheet(
      false,
      <FlagQuizSetup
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

  if (state.status === 'finished') {
    return sheet(
      true,
      <>
        <header className="px-4 pt-3 md:px-6 md:pt-5 lg:px-10">
          <ExitLink href={exitHref} label="Sair da rodada" onExit={exit} />
        </header>
        <main className="flex flex-1 flex-col px-4 pt-4 pb-8 md:justify-center md:px-8 lg:px-20">
          <h1 ref={resultRef} tabIndex={-1} className="sr-only">
            Resultado da rodada de bandeiras
          </h1>
          <ResultSummary
            correct={correctCount(state)}
            total={totalQuestions(state)}
            mistakes={wrongAnswers(state).map((c) => ({
              id: c.code,
              imageSrc: flagUrl(c.code),
              label: c.name,
            }))}
            actions={
              <>
                <Button fullWidth onClick={newRound}>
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

  if (!question) return sheet(true, <LoadingContent spread />);

  const renderQuestion = (current: Question) => {
    const select = (code: string) => dispatch({ type: 'select', code });
    switch (current.type) {
      case 'flag-to-name':
        return (
          <FlagToNameQuestion
            question={current}
            catalog={catalog}
            answer={answer}
            titleRef={titleRef}
            onSelect={select}
          />
        );
      case 'name-to-flag':
        return (
          <NameToFlagQuestion
            question={current}
            catalog={catalog}
            answer={answer}
            titleRef={titleRef}
            onSelect={select}
          />
        );
      case 'type-name':
        return (
          <TypeNameQuestion
            key={index}
            question={current}
            catalog={catalog}
            answer={answer}
            attemptsLeft={attemptsLeft(state)}
            missed={(open?.misses.length ?? 0) > 0}
            fieldRef={fieldRef}
            onSubmit={(text) => dispatch({ type: 'submit-text', text })}
            onGiveUp={() => dispatch({ type: 'give-up' })}
          />
        );
      case 'match-pairs':
        return (
          <MatchPairsQuestion
            key={index}
            question={current}
            catalog={catalog}
            progress={pairs}
            titleRef={titleRef}
            onPick={(side, code) => dispatch({ type: 'pick', side, code })}
          />
        );
    }
  };

  const total = totalQuestions(state);
  const position = endless ? `${index + 1}` : `${index + 1} de ${total}`;

  return sheet(
    true,
    <>
      {endless ? (
        <EndlessHeader
          position={index + 1}
          correct={correctCount(state)}
          canFinish={answeredCount(state) > 0}
          onExit={() => setConfirmingExit(true)}
          onFinish={() => dispatch({ type: 'finish' })}
        />
      ) : (
        <header className={cx('flex items-center gap-4 pt-3 md:grid md:pt-5', SPREAD_COLUMNS)}>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <ExitButton label="Sair da rodada" onClick={() => setConfirmingExit(true)} />
            <ProgressBar
              value={answeredCount(state)}
              max={total}
              results={results}
              current={index}
              label="Progresso da rodada"
            />
          </div>
          {/* "Pergunta" diferencia, para leitores de tela, a posição do total já respondido. */}
          <p className="shrink-0 font-bold md:text-right">
            <span className="sr-only">Pergunta </span>
            {position}
          </p>
        </header>
      )}

      <main className={cx('py-3 md:py-6', QUESTION_GRID)}>
        {renderQuestion(question)}

        {/* Reserva a altura do painel, para ele aparecer sem mexer no resto da tela. No
            celular ele é fixo e cobre também a faixa de código, que completa a reserva. */}
        <div className="row-start-4 min-h-36 short:min-h-26 md:max-lg:grid md:max-lg:content-end md:col-start-2 md:row-start-3 lg:min-h-26">
          {answer && (
            <FeedbackPanel
              key={index}
              className="max-md:fixed max-md:inset-x-0 max-md:bottom-0"
              variant={answer.correct ? 'success' : 'error'}
              title={answer.correct ? 'Mandou bem!' : 'Não foi dessa vez'}
              message={feedbackMessage(answer)}
              onContinue={advance}
            />
          )}
        </div>
      </main>

      <CodeStrip text={`P Bandeiras  Pergunta ${position}`} />

      <ConfirmDialog
        open={confirmingExit}
        title="Abandonar a rodada?"
        message="A rodada está em andamento, e o seu progresso nela será perdido."
        cancelLabel="Continuar jogando"
        confirmLabel="Abandonar rodada"
        onCancel={() => setConfirmingExit(false)}
        onConfirm={exit}
      />
    </>,
  );
}

const SKELETON = 'bg-line/50 motion-safe:animate-pulse';

/** Esqueleto mostrado pelo servidor e no primeiro render, no formato da tela que vem depois. */
function LoadingContent({ spread }: { spread: boolean }) {
  return spread ? (
    <main
      aria-busy="true"
      aria-label="Preparando o jogo"
      className={cx('pt-17 pb-6 md:pt-22', QUESTION_GRID)}
    >
      <div className={cx('aspect-[4/3] rounded-xl', FLAG_WIDTH, SKELETON, PROMPT_CELL)} />
      <div
        className={cx(
          'row-start-2 h-7.5 rounded-button short:h-5.5 md:col-start-2 md:row-start-1 md:h-9',
          SKELETON,
        )}
      />
      <div className={cx('grid gap-3 short:gap-2', ANSWER_CELL)}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={cx('h-14 rounded-md short:h-12 md:h-15', SKELETON)} />
        ))}
      </div>
    </main>
  ) : (
    <main
      aria-busy="true"
      aria-label="Preparando o jogo"
      className="flex flex-1 flex-col gap-8 px-4 py-6 md:px-10 md:py-8"
    >
      <div className={cx('h-9 w-2/3 rounded-button', SKELETON)} />
      <div className={cx('h-32 rounded-button', SKELETON)} />
    </main>
  );
}
