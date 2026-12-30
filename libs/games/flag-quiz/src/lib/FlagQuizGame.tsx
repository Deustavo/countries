'use client';

import { flagUrl } from '@countries/countries';
import {
  Button,
  buttonClasses,
  FeedbackPanel,
  FlagImage,
  OptionButton,
  type OptionButtonState,
  ProgressBar,
  ResultSummary,
} from '@countries/ui';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  canStart,
  DEFAULT_CONFIG,
  effectiveRoundSize,
  type QuizConfig,
  selectPool,
} from './config';
import { type ConfigStorage, loadConfig, saveConfig } from './config-storage';
import { FlagQuizSetup } from './FlagQuizSetup';
import { createRound, type Question, type QuizCountry } from './round';
import {
  answeredCount,
  type AnswerRecord,
  correctCount,
  currentAnswer,
  currentQuestion,
  initialRoundState,
  roundReducer,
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
};

type Phase = 'loading' | 'setup' | 'playing';

/** `window.localStorage`, ou nada se o navegador o bloquear (acessar pode lançar). */
function browserStorage(): ConfigStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

const QUESTION_TITLE = 'Qual é o país desta bandeira?';

function optionState(
  option: QuizCountry,
  question: Question,
  answer?: AnswerRecord,
): OptionButtonState {
  if (!answer) return 'idle';
  if (option.code === answer.selectedCode)
    return answer.correct ? 'selected-correct' : 'selected-wrong';
  if (option.code === question.answer.code) return 'reveal-correct';
  return 'disabled';
}

function isTypingTarget(target: EventTarget | null): boolean {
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
}: FlagQuizGameProps) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG);
  /** Se a configuração foi reaberta pelo resultado (para levar o foco ao título). */
  const [returnedToSetup, setReturnedToSetup] = useState(false);
  const [state, dispatch] = useReducer(roundReducer, initialRoundState);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const storageRef = useRef<ConfigStorage | undefined>(undefined);
  const knownCodes = useMemo(() => new Set(catalog.map((c) => c.code)), [catalog]);

  const deal = useCallback(
    (roundConfig: QuizConfig) => {
      const pool = selectPool(catalog, roundConfig);
      dispatch({
        type: 'restart',
        questions: createRound(pool, rng, effectiveRoundSize(roundConfig, pool.length)),
      });
    },
    [catalog, rng],
  );

  // Lê a configuração guardada (e, no início direto, sorteia a rodada) só no cliente,
  // depois de montar: o HTML do servidor mostra o esqueleto de carregamento e nunca diverge.
  useEffect(() => {
    const resolved = storage ?? browserStorage();
    storageRef.current = resolved;
    const loaded = resolved ? loadConfig(resolved, knownCodes) : DEFAULT_CONFIG;
    setConfig(loaded);
    if (startAt === 'round' && canStart(selectPool(catalog, loaded).length)) {
      deal(loaded);
      setPhase('playing');
    } else {
      setPhase('setup');
    }
  }, [storage, knownCodes, startAt, catalog, deal]);

  const newRound = useCallback(() => deal(config), [deal, config]);

  const start = useCallback(() => {
    if (storageRef.current) saveConfig(storageRef.current, config);
    newRound();
    setPhase('playing');
  }, [config, newRound]);

  const changeConfig = useCallback(() => {
    setReturnedToSetup(true);
    setPhase('setup');
  }, []);

  const question = currentQuestion(state);
  const answer = currentAnswer(state);
  const index = state.status === 'answering' || state.status === 'feedback' ? state.index : -1;

  // A cada nova pergunta, leva o foco ao título para leitores de tela. Vale também para a
  // primeira: o botão que começou a rodada some, e no início direto a página acabou de abrir.
  useEffect(() => {
    if (phase === 'playing' && state.status === 'answering') questionRef.current?.focus();
  }, [phase, index, state.status]);

  // Atalhos: 1–4 escolhem uma opção; Enter continua após o feedback.
  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;

      if (state.status === 'answering' && question) {
        const option = question.options[Number(event.key) - 1];
        if (/^[1-9]$/.test(event.key) && option) {
          event.preventDefault();
          dispatch({ type: 'select', code: option.code });
        }
      } else if (state.status === 'feedback' && event.key === 'Enter') {
        // Com o foco num botão, o Enter já aciona o próprio botão.
        if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)
          return;
        event.preventDefault();
        dispatch({ type: 'continue' });
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, state.status, question]);

  const exitLink = (
    <a
      href={exitHref}
      aria-label="Sair da rodada"
      className="flex size-10 shrink-0 items-center justify-center rounded-full text-3xl leading-none text-muted hover:bg-canvas focus-visible:outline-4 focus-visible:outline-brand"
    >
      <span aria-hidden="true">×</span>
    </a>
  );

  if (phase === 'loading') {
    return (
      <div className="flex min-h-dvh flex-col">
        <main
          aria-busy="true"
          aria-label="Preparando o jogo"
          className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8"
        >
          <div className="h-10 w-2/3 motion-safe:animate-pulse rounded-card bg-line" />
          <div className="h-32 w-full motion-safe:animate-pulse rounded-card bg-line" />
        </main>
      </div>
    );
  }

  if (phase === 'setup') {
    return (
      <FlagQuizSetup
        catalog={catalog}
        config={config}
        onChange={setConfig}
        onStart={start}
        exitHref={exitHref}
        focusHeadingOnMount={returnedToSetup}
      />
    );
  }

  if (state.status === 'finished') {
    return (
      <div className="flex min-h-dvh flex-col">
        <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-6">
          {exitLink}
        </header>
        <main className="flex flex-1 flex-col items-center px-4 py-8">
          <h1 className="sr-only">Resultado da rodada de bandeiras</h1>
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
                  className={buttonClasses({ variant: 'secondary', fullWidth: true })}
                >
                  Voltar ao início
                </a>
              </>
            }
          />
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-6">
        {exitLink}
        <ProgressBar
          value={answeredCount(state)}
          max={totalQuestions(state) || 10}
          label="Progresso da rodada"
        />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
        <h1
          ref={questionRef}
          tabIndex={-1}
          className="text-2xl font-extrabold outline-none sm:text-3xl"
        >
          {QUESTION_TITLE}
        </h1>

        {question ? (
          <>
            <div className="flex justify-center">
              <FlagImage
                // key força recriar a <img>, evitando mostrar a bandeira anterior enquanto a nova carrega
                key={question.answer.code}
                src={flagUrl(question.answer.code)}
                alt="Bandeira a identificar"
                className="shadow-press"
              />
            </div>
            <div role="group" aria-label="Opções de resposta" className="grid gap-3 sm:grid-cols-2">
              {question.options.map((option, i) => (
                <OptionButton
                  key={option.code}
                  label={option.name}
                  shortcut={i + 1}
                  state={optionState(option, question, answer)}
                  onSelect={() => dispatch({ type: 'select', code: option.code })}
                />
              ))}
            </div>
          </>
        ) : (
          <div
            aria-busy="true"
            aria-label="Preparando a rodada"
            className="flex flex-col items-center gap-6"
          >
            <div className="aspect-[4/3] w-full max-w-sm animate-pulse rounded-card bg-line" />
          </div>
        )}
      </main>

      {/* Reserva a altura do painel, que é fixo: assim ele aparece sem mexer no resto da tela. */}
      <footer className="min-h-44 shrink-0 sm:min-h-28">
        {answer && question && (
          <FeedbackPanel
            key={index}
            className="fixed inset-x-0 bottom-0"
            variant={answer.correct ? 'success' : 'error'}
            title={answer.correct ? 'Mandou bem!' : 'Não foi dessa vez'}
            message={answer.correct ? undefined : `Resposta correta: ${question.answer.name}`}
            onContinue={() => dispatch({ type: 'continue' })}
          />
        )}
      </footer>
    </div>
  );
}
