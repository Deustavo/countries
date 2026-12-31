'use client';

import { flagUrl } from '@countries/countries';
import {
  ExitButton,
  ExitLink,
  exitLinkHandler,
  GameSheet,
  useScreenChange,
} from '@countries/game-kit';
import {
  Button,
  buttonClasses,
  CodeStrip,
  ConfirmDialog,
  Countdown,
  cx,
  OpponentProgress,
  ProgressBar,
  ResultSummary,
} from '@countries/ui';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { feedbackMessage } from '../feedback-message';
import { SPREAD_COLUMNS } from '../questions/layout';
import { QuestionStage } from '../QuestionStage';
import type { Question, QuizCountry } from '../round';
import type { MatchSocket, OnlineState, TicketStorage } from './match-client';
import { finishMessage, formatPoints, outcomeTitle, unavailableText } from './messages';
import { MATCH_SIZE } from './protocol';
import { useMatch, useNow } from './useMatch';

export type OnlineMatchProps = {
  catalog: readonly QuizCountry[];
  /** Endereço da API de partidas; sem ele, a tela diz que o modo online está indisponível. */
  apiUrl?: string;
  /** Para onde sair leva. */
  exitHref?: string;
  /** Para onde "Jogar sozinho" leva. */
  soloHref: string;
  /** Padrão: carrega a página. Injete em testes. */
  navigate?: (href: string) => void;
  /** Padrão: recarrega a página. Injete em testes. */
  reload?: () => void;
  /** Padrão: `window.sessionStorage`. */
  storage?: TicketStorage;
  /** Padrão: `WebSocket`. Injete um falso em testes e stories. */
  createSocket?: (url: string) => MatchSocket;
};

type StateOf<S extends OnlineState['screen']> = Extract<OnlineState, { screen: S }>;

const monotonic = () => performance.now();
const loadPage = (href: string) => window.location.assign(href);
const reloadPage = () => window.location.reload();

function tabStorage(): TicketStorage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

/** Título que recebe o foco quando a tela troca. */
function useFocusOnMount() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return ref;
}

/** Partida online de bandeiras: a busca, a contagem, as perguntas e o resultado. */
export function OnlineMatch({
  catalog,
  apiUrl,
  exitHref = '/',
  soloHref,
  navigate = loadPage,
  reload = reloadPage,
  storage,
  createSocket,
}: OnlineMatchProps) {
  const { state, client } = useMatch({
    apiUrl,
    // No servidor não há armazenamento, e nada o lê antes de montar.
    storage: storage ?? (typeof window === 'undefined' ? undefined : tabStorage()),
    createSocket,
    now: monotonic,
  });
  const { closing, onClosed, screenKey, closeAndLeave } = useScreenChange();

  const leaveTo = (href: string) => {
    client.leave();
    closeAndLeave(() => navigate(href));
  };
  const exit = () => leaveTo(exitHref);

  // A espera inteira usa a mesma folha; a pergunta e o resultado sobem numa folha nova.
  const sheet = (kind: 'wait' | 'match' | 'result', content: ReactNode) => (
    <GameSheet
      key={`${kind}-${screenKey}`}
      spread={kind !== 'wait'}
      closing={closing}
      onClosed={onClosed}
    >
      {content}
    </GameSheet>
  );

  const solo = (variant: 'primary' | 'secondary') => (
    <a
      href={soloHref}
      onClick={exitLinkHandler(() => leaveTo(soloHref))}
      className={buttonClasses({ variant, fullWidth: true })}
    >
      Jogar sozinho
    </a>
  );
  const cancel = (label: string) => (
    <a
      href={exitHref}
      onClick={exitLinkHandler(exit)}
      className={buttonClasses({ variant: 'secondary', fullWidth: true })}
    >
      {label}
    </a>
  );

  switch (state.screen) {
    case 'searching':
      return sheet(
        'wait',
        <WaitContent
          title="Procurando adversário"
          text={
            state.slow
              ? 'Há pouca gente jogando agora. Você pode esperar mais um pouco ou jogar sozinho.'
              : '10 perguntas do nível médio, em até 2 minutos. Acertar mais rápido vale mais pontos.'
          }
          actions={
            <>
              {state.slow && solo('primary')}
              {cancel('Cancelar')}
            </>
          }
        >
          <SearchTime since={state.since} />
        </WaitContent>,
      );

    case 'found':
      return sheet(
        'wait',
        <WaitContent
          title={state.resuming ? 'Voltando à partida' : 'Adversário encontrado'}
          text={state.resuming ? 'O tempo dela continua correndo.' : 'A partida já vai começar.'}
          actions={cancel('Sair')}
        >
          {state.startsAt !== null && <StartCount startsAt={state.startsAt} />}
        </WaitContent>,
      );

    case 'exhausted':
      return sheet(
        'wait',
        <WaitContent
          title="Ninguém apareceu"
          text="Não há outra pessoa procurando partida agora."
          actions={
            <>
              <Button fullWidth onClick={() => client.searchAgain()}>
                Procurar de novo
              </Button>
              {solo('secondary')}
              {cancel('Voltar ao início')}
            </>
          }
        />,
      );

    case 'unavailable': {
      const { title, text, action } = unavailableText(state.reason);
      return sheet(
        'wait',
        <WaitContent
          title={title}
          text={text}
          actions={
            <>
              <Button fullWidth onClick={action === 'reload' ? reload : () => client.start()}>
                {action === 'reload' ? 'Recarregar a página' : 'Tentar de novo'}
              </Button>
              {solo('secondary')}
              {cancel('Voltar ao início')}
            </>
          }
        />,
      );
    }

    case 'playing':
      return sheet(
        'match',
        <PlayingContent
          state={state}
          catalog={catalog}
          closing={closing}
          onAnswer={client.answer}
          onNext={client.next}
          onExit={exit}
        />,
      );

    case 'finished':
      return sheet(
        'result',
        <FinishedContent
          state={state}
          exitHref={exitHref}
          onExit={exit}
          onSearch={() => client.searchAgain()}
        />,
      );
  }
}

type WaitContentProps = {
  title: string;
  text: string;
  /** Contagem de tempo, se houver. */
  children?: ReactNode;
  actions: ReactNode;
};

/** Tela sem pergunta: busca, contagem e avisos. */
function WaitContent({ title, text, children, actions }: WaitContentProps) {
  const titleRef = useFocusOnMount();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-8 text-center md:px-10">
      {/* Região viva: a mudança de situação é lida mesmo com o foco em outro lugar. */}
      <div role="status" className="flex flex-col items-center gap-3">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="text-3xl leading-tight font-bold outline-none md:text-4xl"
        >
          {title}
        </h1>
        <p className="max-w-md text-balance">{text}</p>
      </div>
      <div className="grid min-h-24 place-items-center">{children}</div>
      <div className="flex w-full max-w-sm flex-col gap-3.5">{actions}</div>
    </main>
  );
}

function SearchTime({ since }: { since: number }) {
  const seconds = Math.max(0, Math.floor((useNow(monotonic) - since) / 1000));
  return (
    <div className="flex flex-col items-center gap-4">
      <span aria-hidden="true" className="flex gap-2">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-3 rounded-full bg-ink motion-safe:animate-pulse"
            style={{ animationDelay: `${dot * 250}ms` }}
          />
        ))}
      </span>
      <p role="timer" aria-label="Tempo de espera" className="text-xl font-bold tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </p>
    </div>
  );
}

function StartCount({ startsAt }: { startsAt: number }) {
  const left = Math.max(1, Math.ceil((startsAt - useNow(monotonic)) / 1000));
  return (
    <p
      role="timer"
      aria-label="A partida começa em"
      className="text-8xl leading-none font-bold tabular-nums"
    >
      {left}
    </p>
  );
}

type PlayingContentProps = {
  state: StateOf<'playing'>;
  catalog: readonly QuizCountry[];
  closing: boolean;
  onAnswer: Parameters<typeof QuestionStage>[0]['onAction'];
  onNext: () => void;
  onExit: () => void;
};

/** Bandeiras que a pergunta mostra. */
function flagCodes(question: Question): string[] {
  switch (question.type) {
    case 'name-to-flag':
      return question.options.map((c) => c.code);
    case 'match-pairs':
      return question.flags.map((c) => c.code);
    default:
      return [question.answer.code];
  }
}

function PlayingContent({
  state,
  catalog,
  closing,
  onAnswer,
  onNext,
  onExit,
}: PlayingContentProps) {
  const [confirmingExit, setConfirmingExit] = useState(false);
  const { you, opponent } = state.view;
  const { current } = you;
  // Arredonda para cima: o último segundo ainda aparece como 0:01.
  const seconds = Math.ceil((state.endsAt - useNow(monotonic)) / 1000);
  const position = `${you.index + 1} de ${MATCH_SIZE}`;

  let opponentStatus: 'playing' | 'done' | 'offline' = 'playing';
  if (opponent.done) opponentStatus = 'done';
  else if (!opponent.connected) opponentStatus = 'offline';

  const answer = current?.answer ?? undefined;
  // Os pontos chegam um instante depois do acerto: vão no fim, e o espaço guarda o lugar da linha.
  const message =
    answer &&
    [feedbackMessage(answer), current?.points ? `+${formatPoints(current.points)}` : undefined]
      .filter(Boolean)
      .join('. ');

  // Adianta as bandeiras da próxima pergunta, para ela já aparecer inteira.
  useEffect(() => {
    if (!you.next) return;
    for (const code of flagCodes(you.next)) new Image().src = flagUrl(code);
  }, [you.next]);

  return (
    <>
      <header className={cx('flex flex-col gap-1.5 pt-3 md:pt-5', SPREAD_COLUMNS)}>
        <div className="flex items-center gap-3">
          <ExitButton label="Sair da partida" onClick={() => setConfirmingExit(true)} />
          <ProgressBar
            className="flex-1"
            value={you.results.length}
            max={MATCH_SIZE}
            results={you.results}
            current={you.index}
            label="Seu progresso"
          />
          <Countdown seconds={seconds} />
        </div>
        <div className="flex items-start justify-between gap-2">
          <p className="shrink-0 text-sm leading-tight tabular-nums">
            {current ? (
              <>
                Você: <span className="font-bold">{position}</span>
              </>
            ) : (
              <span className="font-bold">Você terminou</span>
            )}
          </p>
          <OpponentProgress
            position={opponent.index + 1}
            total={MATCH_SIZE}
            status={opponentStatus}
          />
        </div>
        <p
          role="status"
          className={cx(
            state.reconnecting &&
              'rounded-button border-2 border-danger bg-danger-soft px-3 py-1 text-center font-bold text-danger-ink',
          )}
        >
          {state.reconnecting && 'Reconectando…'}
        </p>
      </header>

      {current ? (
        <QuestionStage
          index={you.index}
          question={current.question}
          catalog={catalog}
          pairs={current.pairs}
          attemptsLeft={current.attemptsLeft}
          missed={current.missed}
          answer={answer}
          message={message || (answer?.correct ? '\u00a0' : undefined)}
          paused={confirmingExit || closing}
          onAction={onAnswer}
          onContinue={onNext}
        />
      ) : (
        <WaitingOpponent points={you.points} />
      )}

      <CodeStrip text={`P Bandeiras online  Pergunta ${position}`} />

      <ConfirmDialog
        open={confirmingExit}
        title="Abandonar a partida?"
        message="O seu adversário vence, e o tempo continua correndo enquanto você decide."
        cancelLabel="Continuar jogando"
        confirmLabel="Abandonar partida"
        onCancel={() => setConfirmingExit(false)}
        onConfirm={() => {
          setConfirmingExit(false);
          onExit();
        }}
      />
    </>
  );
}

function WaitingOpponent({ points }: { points: number }) {
  const titleRef = useFocusOnMount();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <h1 ref={titleRef} tabIndex={-1} className="text-3xl font-bold outline-none md:text-4xl">
        Você terminou!
      </h1>
      <p className="text-xl font-bold">{formatPoints(points)}</p>
      <p>O resultado aparece quando o adversário terminar ou o tempo acabar.</p>
    </main>
  );
}

type FinishedContentProps = {
  state: StateOf<'finished'>;
  exitHref: string;
  onExit: () => void;
  onSearch: () => void;
};

function FinishedContent({ state, exitHref, onExit, onSearch }: FinishedContentProps) {
  const titleRef = useFocusOnMount();
  const { you, opponent, outcome, reason } = state.view;
  const title = outcomeTitle(outcome);
  const explanation = finishMessage(reason, outcome);

  return (
    <>
      <header className="px-4 pt-3 md:px-6 md:pt-5 lg:px-10">
        <ExitLink href={exitHref} label="Sair da partida" onExit={onExit} />
      </header>
      <main className="flex flex-1 flex-col px-4 pt-4 pb-8 md:justify-center md:px-8 lg:px-20">
        <h1 ref={titleRef} tabIndex={-1} className="sr-only">
          Resultado da partida: {title}
        </h1>
        <ResultSummary
          correct={you.correct}
          total={MATCH_SIZE}
          headline={title}
          details={
            <>
              {explanation && <p>{explanation}</p>}
              <table className="mt-2 w-full max-w-sm text-left whitespace-nowrap tabular-nums max-[24rem]:text-sm">
                <caption className="sr-only">Placar</caption>
                <thead className="sr-only">
                  <tr>
                    <th scope="col">Jogador</th>
                    <th scope="col">Pontos</th>
                    <th scope="col">Acertos</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Você', ...you },
                    { name: 'Adversário', ...opponent },
                  ].map(({ name, points, correct }) => (
                    <tr key={name} className="border-t border-line-strong">
                      <th scope="row" className="py-2 font-bold">
                        {name}
                      </th>
                      <td className="py-2 text-right font-bold">{formatPoints(points)}</td>
                      <td className="py-2 pl-3 text-right">
                        {correct} {correct === 1 ? 'acerto' : 'acertos'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          }
          emptyMessage={you.correct < MATCH_SIZE ? 'Nenhuma bandeira para revisar' : undefined}
          mistakes={you.mistakes.map((c) => ({
            id: c.code,
            imageSrc: flagUrl(c.code),
            label: c.name,
          }))}
          actions={
            <>
              <Button fullWidth onClick={onSearch}>
                Procurar outra partida
              </Button>
              <a
                href={exitHref}
                onClick={exitLinkHandler(onExit)}
                className={buttonClasses({ variant: 'secondary', fullWidth: true })}
              >
                Voltar ao início
              </a>
            </>
          }
        />
      </main>
    </>
  );
}
