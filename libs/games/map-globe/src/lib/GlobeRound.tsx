'use client';

import { flagUrl } from '@countries/countries';
import { EndlessHeader, ExitButton } from '@countries/game-kit';
import { Button, ConfirmDialog, cx, FeedbackPanel, FlagImage, ProgressBar } from '@countries/ui';
import { type ReactNode, type Ref, useEffect, useMemo, useRef, useState } from 'react';
import type { Prompt } from './config';
import { Globe, type GlobeHandle } from './Globe';
import { feedbackMessage, missMessage } from './messages';
import { areaStates, correctCount, type RoundAction, type RoundState } from './round-state';

export type OpenRoundState = Extract<RoundState, { status: 'answering' | 'feedback' }>;

export type GlobeRoundProps = {
  state: OpenRoundState;
  /** Só as respostas: "Continuar" e "Encerrar" podem trocar de tela, e ficam com quem usa. */
  dispatch: (action: Extract<RoundAction, { type: 'tap' | 'confirm' | 'give-up' }>) => void;
  /** Países do conjunto da rodada. */
  codes: readonly string[];
  prompt: Prompt;
  endless: boolean;
  onContinue: () => void;
  onFinish: () => void;
  /** Sai do jogo, já confirmado. */
  onExit: () => void;
  worldUrl?: string;
  /**
   * Cabeçalho no lugar do da rodada (barra de progresso e posição, ou o da infinita), com a própria
   * saída: ex.: o cronômetro e o andamento do adversário, na partida online.
   */
  header?: ReactNode;
  /** Complemento do texto do painel de feedback (ex.: os pontos da resposta, na partida online). */
  feedbackExtra?: string;
};

/** Largura e margens de tudo que fica acima e abaixo do globo. */
export const GLOBE_COLUMN = 'mx-auto w-full max-w-3xl px-4';
const COLUMN = GLOBE_COLUMN;

/** Tela da pergunta, para dentro de um `GlobeScreen`. */
export function GlobeRound({
  state,
  dispatch,
  codes,
  prompt,
  endless,
  onContinue,
  onFinish,
  onExit,
  worldUrl,
  header,
  feedbackExtra,
}: GlobeRoundProps) {
  const globeRef = useRef<GlobeHandle>(null);
  const globeBoxRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [confirmingExit, setConfirmingExit] = useState(false);

  const { index, questions, answers, misses, maxAttempts } = state;
  const target = questions[index];
  const record = state.status === 'feedback' ? answers[index] : undefined;
  const selected = state.status === 'answering' ? state.selected : undefined;
  const states = useMemo(() => areaStates(state), [state]);
  const results = useMemo(() => answers.map((a) => a.correct), [answers]);

  // A cada pergunta, o foco vai para o título, que a anuncia, e o globo volta a aparecer inteiro.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    if (index > 0) globeRef.current?.resetZoom();
  }, [index]);

  // O painel cobre o pé do globo: a resposta é mostrada na parte que sobra.
  useEffect(() => {
    if (!record || !ready) return;
    const covered = () => {
      const globe = globeBoxRef.current?.getBoundingClientRect();
      const panel = panelRef.current?.getBoundingClientRect();
      return globe && panel ? Math.max(0, globe.bottom - panel.top) : 0;
    };
    const { code } = record.country;
    if (record.correct) globeRef.current?.uncover(code, covered());
    else globeRef.current?.flyTo(code, covered());

    // Ao virar o celular, o painel muda de altura.
    const onResize = () => requestAnimationFrame(() => globeRef.current?.uncover(code, covered()));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [record, ready]);

  const canGiveUp = ready && !record;
  const canConfirm = canGiveUp && selected !== undefined;

  return (
    <>
      {header ??
        (endless ? (
          <EndlessHeader
            className={cx(COLUMN, 'pt-2')}
            position={index + 1}
            correct={correctCount(answers)}
            canFinish={answers.length > 0}
            onExit={() => setConfirmingExit(true)}
            onFinish={onFinish}
          />
        ) : (
          <header className={cx(COLUMN, 'flex items-center gap-3 pt-2')}>
            <ExitButton label="Sair da rodada" onClick={() => setConfirmingExit(true)} />
            <ProgressBar
              value={answers.length}
              max={questions.length}
              results={results}
              current={index}
              label="Progresso da rodada"
            />
            <p className="shrink-0 font-bold tabular-nums">
              <span className="sr-only">Pergunta </span>
              {index + 1} de {questions.length}
            </p>
          </header>
        ))}

      <main className="flex min-h-0 flex-1 flex-col flat:contents">
        <Question ref={titleRef} name={target.name} code={target.code} prompt={prompt} />

        <div
          ref={globeBoxRef}
          className="relative min-h-0 flex-1 flat:col-start-2 flat:row-span-3 flat:row-start-1"
        >
          <Globe
            ref={globeRef}
            worldUrl={worldUrl}
            codes={codes}
            states={states}
            onPick={(area, time) => dispatch({ type: 'tap', area, time })}
            onReadyChange={setReady}
          />
          {/* Sobre o globo, para ele não mudar de tamanho. O elemento fica sempre montado: é assim que
              o leitor de tela anuncia o texto que chega depois. */}
          <p
            role="status"
            className="pointer-events-none absolute top-1 right-20 left-3 flex justify-center"
          >
            {!record && misses.length > 0 && (
              <span
                key={misses.length}
                className="rounded-button border border-danger bg-danger-soft px-3 py-1.5 leading-tight font-bold text-danger-ink motion-safe:animate-fade-in"
              >
                {missMessage(misses, maxAttempts)}
              </span>
            )}
          </p>
          {/* Nunca diz qual é o país: isso daria a resposta. */}
          <p role="status" className="sr-only">
            {selected && (
              <span key={selected.time}>País selecionado. Confirme ou escolha outro.</span>
            )}
          </p>
        </div>

        <div
          inert={record !== undefined}
          className={cx(
            COLUMN,
            'grid grid-cols-2 gap-3 pt-2 pb-4 short:pb-3 flat:col-start-1 flat:row-start-3 flat:pb-3',
          )}
        >
          <Button
            variant="secondary"
            aria-disabled={canGiveUp ? undefined : true}
            onClick={canGiveUp ? () => dispatch({ type: 'give-up' }) : undefined}
            className="px-2!"
          >
            Não sei
          </Button>
          <Button
            aria-disabled={canConfirm ? undefined : true}
            onClick={canConfirm ? () => dispatch({ type: 'confirm' }) : undefined}
            className="px-2!"
          >
            Confirmar
          </Button>
        </div>

        {record && (
          <div ref={panelRef} className="absolute inset-x-0 bottom-0">
            <FeedbackPanel
              key={index}
              band
              variant={record.correct ? 'success' : 'error'}
              title={record.correct ? 'Mandou bem!' : 'Não foi dessa vez'}
              message={
                feedbackExtra
                  ? `${feedbackMessage(record)} ${feedbackExtra}`
                  : feedbackMessage(record)
              }
              onContinue={onContinue}
            />
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmingExit && !header}
        title="Abandonar a rodada?"
        message="A rodada está em andamento, e o seu progresso nela será perdido."
        cancelLabel="Continuar jogando"
        confirmLabel="Abandonar rodada"
        onCancel={() => setConfirmingExit(false)}
        onConfirm={() => {
          setConfirmingExit(false);
          onExit();
        }}
      />
    </>
  );
}

type QuestionProps = {
  /** Recebe o foco a cada pergunta. */
  ref: Ref<HTMLHeadingElement>;
  code: string;
  name: string;
  prompt: Prompt;
};

function Question({ ref, code, name, prompt }: QuestionProps) {
  const title = 'min-w-0 flex-1 leading-tight outline-none';
  return (
    <div
      className={cx(
        COLUMN,
        // Altura para o nome em duas linhas: assim o globo quase nunca muda de tamanho.
        'flex min-h-24 items-center gap-4 py-2 short:min-h-20 short:py-1 flat:row-start-2 flat:overflow-y-auto',
      )}
    >
      {prompt !== 'name' && (
        <FlagImage
          src={flagUrl(code)}
          alt={prompt === 'flag' ? 'Bandeira a identificar' : `Bandeira: ${name}`}
          size="sm"
          className={cx('shrink-0 md:w-24 flat:w-16', prompt === 'flag' && 'w-24')}
        />
      )}
      {prompt === 'flag' ? (
        <h1 ref={ref} tabIndex={-1} className={cx(title, 'text-xl font-bold md:text-2xl')}>
          Encontre no globo o país desta bandeira
        </h1>
      ) : (
        <h1 ref={ref} tabIndex={-1} className={title}>
          <span className="block text-base leading-tight text-muted">Encontre no globo</span>{' '}
          <span
            className={cx(
              'block font-bold wrap-break-word',
              name.length > 14
                ? 'text-xl leading-tight md:text-3xl flat:text-xl'
                : 'text-2xl leading-tight md:text-3xl flat:text-2xl',
            )}
          >
            {name}
          </span>
        </h1>
      )}
    </div>
  );
}
