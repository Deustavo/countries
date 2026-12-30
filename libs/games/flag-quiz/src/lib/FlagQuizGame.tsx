'use client';

import { flagUrl } from '@countries/countries';
import {
  Button,
  buttonClasses,
  CodeStrip,
  cx,
  FeedbackPanel,
  FlagImage,
  OptionButton,
  type OptionButtonState,
  ProgressBar,
  ResultSummary,
  Stamp,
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
import { ExitLink, GameSheet } from './GameSheet';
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

/** Margens e colunas do cabeçalho e da pergunta: com elas iguais, a dobra cai entre as páginas. */
const SPREAD_COLUMNS = 'px-4 md:grid-cols-2 md:gap-x-14 md:px-6 lg:gap-x-20 lg:px-10 xl:gap-x-28';
/** Uma coluna no celular; a partir de `md`, bandeira à esquerda e o resto à direita. */
const QUESTION_GRID = cx('grid flex-1 content-start gap-y-4 md:content-center', SPREAD_COLUMNS);
const FLAG_CELL = 'row-start-1 md:col-start-1 md:row-span-2 md:self-center';
const OPTIONS_CELL = 'row-start-3 md:col-start-2 md:row-start-2';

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
  const results = useMemo(
    () => (state.status === 'loading' ? [] : state.answers.map((a) => a.correct)),
    [state],
  );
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

  if (phase === 'loading') return <LoadingSheet spread={startAt === 'round'} />;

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
      <GameSheet spread>
        <header className="px-4 pt-3 md:px-6 md:pt-5 lg:px-10">
          <ExitLink href={exitHref} label="Sair da rodada" />
        </header>
        <main className="flex flex-1 flex-col px-4 pt-4 pb-8 md:justify-center md:px-8 lg:px-20">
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
      </GameSheet>
    );
  }

  if (!question) return <LoadingSheet spread />;

  const total = totalQuestions(state);
  const position = `${index + 1} de ${total}`;

  return (
    <GameSheet spread>
      <header className={cx('flex items-center gap-4 pt-3 md:grid md:pt-5', SPREAD_COLUMNS)}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <ExitLink href={exitHref} label="Sair da rodada" />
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

      <main className={cx('py-3 md:py-6', QUESTION_GRID)}>
        <h1
          ref={questionRef}
          tabIndex={-1}
          // A margem de rolagem cobre a bandeira, que no celular fica acima do título: ao
          // receber o foco, ele não a deixa fora da tela.
          className="row-start-2 text-2xl leading-tight font-bold outline-none max-md:scroll-mt-80 md:col-start-2 md:row-start-1 md:text-3xl"
        >
          {QUESTION_TITLE}
        </h1>

        <div className={cx('relative mx-auto w-full max-w-60 md:max-w-lg', FLAG_CELL)}>
          <FlagImage
            // key força recriar a <img>, evitando mostrar a bandeira anterior enquanto a nova carrega
            key={question.answer.code}
            src={flagUrl(question.answer.code)}
            alt="Bandeira a identificar"
          />
          {answer && (
            <Stamp
              tone={answer.correct ? 'success' : 'danger'}
              title={answer.correct ? 'Visto concedido' : 'Visto negado'}
              detail={question.answer.name}
              className="absolute right-0 bottom-2 md:-right-3 md:bottom-0"
            />
          )}
        </div>

        <div
          role="group"
          aria-label="Opções de resposta"
          className={cx('grid content-start gap-3', OPTIONS_CELL)}
        >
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

        {/* Reserva a altura do painel, para ele aparecer sem mexer no resto da tela. No
            celular ele é fixo e cobre também a faixa de código, que completa a reserva. */}
        <div className="row-start-4 min-h-36 md:col-start-2 md:row-start-3 lg:min-h-26">
          {answer && (
            <FeedbackPanel
              key={index}
              className="max-md:fixed max-md:inset-x-0 max-md:bottom-0"
              variant={answer.correct ? 'success' : 'error'}
              title={answer.correct ? 'Mandou bem!' : 'Não foi dessa vez'}
              message={answer.correct ? undefined : `Resposta correta: ${question.answer.name}`}
              onContinue={() => dispatch({ type: 'continue' })}
            />
          )}
        </div>
      </main>

      <CodeStrip text={`P Bandeiras  Pergunta ${position}`} />
    </GameSheet>
  );
}

const SKELETON = 'bg-line/50 motion-safe:animate-pulse';

/** Esqueleto mostrado pelo servidor e no primeiro render, no formato da tela que vem depois. */
function LoadingSheet({ spread }: { spread: boolean }) {
  return (
    <GameSheet spread={spread}>
      {spread ? (
        <main
          aria-busy="true"
          aria-label="Preparando o jogo"
          className={cx('pt-17 pb-6', QUESTION_GRID)}
        >
          <div
            className={cx(
              'mx-auto aspect-[4/3] w-full max-w-60 rounded-xl md:max-w-lg',
              SKELETON,
              FLAG_CELL,
            )}
          />
          <div className={cx('grid content-start gap-3', OPTIONS_CELL)}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className={cx('h-14 rounded-button md:h-15', SKELETON)} />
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
      )}
    </GameSheet>
  );
}
