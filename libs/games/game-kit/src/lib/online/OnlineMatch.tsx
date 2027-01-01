'use client';

import {
  Button,
  buttonClasses,
  CodeStrip,
  ConfirmDialog,
  Countdown,
  cx,
  OpponentProgress,
  ProgressBar,
  type ResultMistake,
  ResultSummary,
} from '@countries/ui';
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { ExitButton, ExitLink, exitLinkHandler, GameSheet } from '../GameSheet';
import { useScreenChange } from '../useScreenChange';
import type {
  AnsweredQuestion,
  MatchGame,
  MatchSocket,
  OnlineState,
  TicketStorage,
} from './match-client';
import {
  finishMessage,
  formatPoints,
  matchPosition,
  ONLINE_TEXTS as T,
  outcomeTitle,
  unavailableText,
} from './messages';
import { MATCH_SIZE, type OpponentStatus, type OwnProgress } from './protocol';
import { useMatch, useNow } from './useMatch';

/** O que a tela da pergunta de um jogo recebe do `OnlineMatch`. */
export type OnlineQuestionProps<Current, Question, Action> = {
  /** Posição da pergunta atual, a partir de 0. */
  index: number;
  /** A pergunta atual e o andamento dela. */
  current: Current;
  you: OwnProgress<Current, Question>;
  opponent: OpponentStatus;
  /**
   * Cabeçalho pronto (`MatchHeader`): "×", progresso, cronômetro, adversário e "Reconectando…". A tela o
   * põe onde quiser; para outro arranjo, monte o seu com as mesmas peças e `endsAt`, `reconnecting`
   * e `onExit`.
   */
  header: ReactNode;
  /** Fim da partida, no relógio de `performance.now()`. */
  endsAt: number;
  reconnecting: boolean;
  /** A janela de abandonar está aberta, ou a tela está saindo: a pergunta não responde aos atalhos. */
  paused: boolean;
  /**
   * Só com `layout="full"`, em que a tela não fica numa folha: ela desce com `closing` e avisa, com
   * `onClosed`, quando terminou (sem isso, sair não acontece).
   */
  closing: boolean;
  onClosed: () => void;
  onAction: (action: Action) => void;
  onContinue: () => void;
  /** Pede para abandonar a partida: abre a confirmação. */
  onExit: () => void;
};

export type OnlineMatchProps<Current extends AnsweredQuestion, Question, Mistake, Action> = {
  /** Fila, chave da credencial e regras do jogo (veja `MatchGame`). */
  game: MatchGame<Current, Question, Action>;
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
  /** Resumo das regras, na busca (ex.: "10 perguntas…, em até 2 minutos"). */
  rules: string;
  /** A pergunta atual. Enquanto houver uma; depois da última, a espera pelo outro é daqui. */
  renderQuestion: (props: OnlineQuestionProps<Current, Question, Action>) => ReactNode;
  /** Cada erro na revisão do resultado. */
  mistakeItem: (mistake: Mistake) => ResultMistake;
  /** Revisão sem erros e sem acertar tudo (ex.: "Nenhuma bandeira para revisar"). */
  reviewEmptyMessage: string;
  /** Início do texto da faixa decorativa (ex.: "P Bandeiras online"). */
  codeLabel: string;
  /**
   * `sheet` (padrão): a pergunta fica na folha (`GameSheet`), com a faixa e o cabeçalho que ela põe.
   * `full`: a pergunta ocupa a tela como quiser, sem folha, e cuida da própria subida e descida.
   */
  layout?: 'sheet' | 'full';
  /** Margens do cabeçalho pronto, para alinhar com a pergunta. */
  headerClassName?: string;
  /**
   * Montado depois da folha enquanto a dupla está formada e a contagem corre, antes da primeira
   * pergunta: para adiantar o que demora a carregar (ex.: importar o globo). Não é mostrado por conta
   * própria: se desenhar algo, o jogo o esconde da tela e da leitura.
   */
  preparing?: ReactNode;
};

type StateOf<S extends OnlineState['screen'], C, Q, M> = Extract<
  OnlineState<C, Q, M>,
  { screen: S }
>;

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

/**
 * Partida online de qualquer jogo: a busca, a contagem, o cronômetro, o andamento do adversário, a
 * espera pelo outro, os avisos e o resultado. O jogo entra com `game`, a tela da pergunta e a linha de
 * cada erro.
 */
export function OnlineMatch<Current extends AnsweredQuestion, Question, Mistake, Action>({
  game,
  apiUrl,
  exitHref = '/',
  soloHref,
  navigate = loadPage,
  reload = reloadPage,
  storage,
  createSocket,
  rules,
  renderQuestion,
  mistakeItem,
  reviewEmptyMessage,
  codeLabel,
  layout = 'sheet',
  headerClassName,
  preparing,
}: OnlineMatchProps<Current, Question, Mistake, Action>) {
  const { state, client } = useMatch<Current, Question, Mistake, Action>({
    ...game,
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
      {T.solo}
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

  return (
    <>
      {screen()}
      {/* Sempre no mesmo lugar, depois da tela: a folha da espera não é montada de novo. */}
      {state.screen === 'found' && preparing}
    </>
  );

  function screen() {
    switch (state.screen) {
      case 'searching':
        return sheet(
          'wait',
          <WaitContent
            title={T.searching}
            text={state.slow ? T.slowSearch : rules}
            actions={
              <>
                {state.slow && solo('primary')}
                {cancel(T.cancel)}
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
            title={state.resuming ? T.resuming : T.found}
            text={state.resuming ? T.resumingText : T.foundText}
            actions={cancel(T.leave)}
          >
            {state.startsAt !== null && <StartCount startsAt={state.startsAt} />}
          </WaitContent>,
        );

      case 'exhausted':
        return sheet(
          'wait',
          <WaitContent
            title={T.exhausted}
            text={T.exhaustedText}
            actions={
              <>
                <Button fullWidth onClick={() => client.searchAgain()}>
                  {T.searchAgain}
                </Button>
                {solo('secondary')}
                {cancel(T.home)}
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
                  {action === 'reload' ? T.reload : T.retry}
                </Button>
                {solo('secondary')}
                {cancel(T.home)}
              </>
            }
          />,
        );
      }

      case 'playing': {
        const content = (
          <PlayingContent
            state={state}
            layout={layout}
            closing={closing}
            onClosed={onClosed}
            headerClassName={headerClassName}
            codeLabel={codeLabel}
            renderQuestion={renderQuestion}
            onAnswer={client.answer}
            onNext={client.next}
            onExit={exit}
          />
        );
        // Sem folha, a pergunta cuida de subir e descer; depois da última, a espera volta à folha.
        if (layout === 'full' && state.view.you.current)
          return <Fragment key={`full-${screenKey}`}>{content}</Fragment>;
        return sheet('match', content);
      }

      case 'finished':
        return sheet(
          'result',
          <FinishedContent
            state={state}
            exitHref={exitHref}
            mistakeItem={mistakeItem}
            reviewEmptyMessage={reviewEmptyMessage}
            onExit={exit}
            onSearch={() => client.searchAgain()}
          />,
        );
    }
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
      <p role="timer" aria-label={T.searchTime} className="text-xl font-bold tabular-nums">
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
      aria-label={T.startsIn}
      className="text-8xl leading-none font-bold tabular-nums"
    >
      {left}
    </p>
  );
}

/** Cronômetro da partida, a partir de `endsAt` (relógio de `performance.now()`). */
export function MatchCountdown({ endsAt }: { endsAt: number }) {
  // Arredonda para cima: o último segundo ainda aparece como 0:01.
  const seconds = Math.ceil((endsAt - useNow(monotonic)) / 1000);
  return <Countdown seconds={seconds} />;
}

export type MatchStandingProps = {
  you: Pick<OwnProgress<unknown, unknown>, 'index' | 'current'>;
  opponent: OpponentStatus;
  className?: string;
};

/** Onde cada um está: "Você: 3 de 10" (ou "Você terminou") e a posição do adversário. */
export function MatchStanding({ you, opponent, className }: MatchStandingProps) {
  let opponentStatus: 'playing' | 'done' | 'offline' = 'playing';
  if (opponent.done) opponentStatus = 'done';
  else if (!opponent.connected) opponentStatus = 'offline';
  return (
    <div className={cx('flex items-start justify-between gap-2', className)}>
      <p className="shrink-0 text-sm leading-tight tabular-nums">
        {you.current ? (
          <>
            {T.youAt} <span className="font-bold">{matchPosition(you.index, MATCH_SIZE)}</span>
          </>
        ) : (
          <span className="font-bold">{T.youFinished}</span>
        )}
      </p>
      <OpponentProgress position={opponent.index + 1} total={MATCH_SIZE} status={opponentStatus} />
    </div>
  );
}

/** Aviso de queda: fica montado vazio, para a região viva anunciar quando ele aparece. */
export function ReconnectingNotice({
  reconnecting,
  className,
}: {
  reconnecting: boolean;
  className?: string;
}) {
  return (
    <p
      role="status"
      className={cx(
        reconnecting &&
          'rounded-button border-2 border-danger bg-danger-soft px-3 py-1 text-center font-bold text-danger-ink',
        className,
      )}
    >
      {reconnecting && T.reconnecting}
    </p>
  );
}

export type MatchHeaderProps = {
  you: Pick<OwnProgress<unknown, unknown>, 'index' | 'current' | 'results'>;
  opponent: OpponentStatus;
  endsAt: number;
  reconnecting: boolean;
  /** Pede para abandonar: abre a confirmação. */
  onExit: () => void;
  className?: string;
};

/** Cabeçalho da partida: "×", o seu progresso, o cronômetro, o adversário e o aviso de queda. */
export function MatchHeader({
  you,
  opponent,
  endsAt,
  reconnecting,
  onExit,
  className,
}: MatchHeaderProps) {
  return (
    <header className={cx('flex flex-col gap-1.5 pt-3 md:pt-5', className)}>
      <div className="flex items-center gap-3">
        <ExitButton label={T.exitMatch} onClick={onExit} />
        <ProgressBar
          className="flex-1"
          value={you.results.length}
          max={MATCH_SIZE}
          results={you.results}
          current={you.index}
          label={T.yourProgress}
        />
        <MatchCountdown endsAt={endsAt} />
      </div>
      <MatchStanding you={you} opponent={opponent} />
      <ReconnectingNotice reconnecting={reconnecting} />
    </header>
  );
}

type PlayingContentProps<Current, Question, Mistake, Action> = {
  state: StateOf<'playing', Current, Question, Mistake>;
  layout: 'sheet' | 'full';
  closing: boolean;
  onClosed: () => void;
  headerClassName?: string;
  codeLabel: string;
  renderQuestion: (props: OnlineQuestionProps<Current, Question, Action>) => ReactNode;
  onAnswer: (action: Action) => void;
  onNext: () => void;
  onExit: () => void;
};

function PlayingContent<Current, Question, Mistake, Action>({
  state,
  layout,
  closing,
  onClosed,
  headerClassName,
  codeLabel,
  renderQuestion,
  onAnswer,
  onNext,
  onExit,
}: PlayingContentProps<Current, Question, Mistake, Action>) {
  const [confirmingExit, setConfirmingExit] = useState(false);
  const { you, opponent } = state.view;
  const { current } = you;
  const askExit = () => setConfirmingExit(true);
  const header = (
    <MatchHeader
      you={you}
      opponent={opponent}
      endsAt={state.endsAt}
      reconnecting={state.reconnecting}
      onExit={askExit}
      className={headerClassName}
    />
  );
  const inSheet = layout === 'sheet' || !current;

  return (
    <>
      {current
        ? renderQuestion({
            index: you.index,
            current,
            you,
            opponent,
            header,
            endsAt: state.endsAt,
            reconnecting: state.reconnecting,
            paused: confirmingExit || closing,
            closing,
            onClosed,
            onAction: onAnswer,
            onContinue: onNext,
            onExit: askExit,
          })
        : header}
      {!current && <WaitingOpponent points={you.points} />}

      {inSheet && (
        <CodeStrip text={`${codeLabel}  Pergunta ${matchPosition(you.index, MATCH_SIZE)}`} />
      )}

      <ConfirmDialog
        open={confirmingExit}
        title={T.confirmExitTitle}
        message={T.confirmExitText}
        cancelLabel={T.keepPlaying}
        confirmLabel={T.abandon}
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
        {T.waitingTitle}
      </h1>
      <p className="text-xl font-bold">{formatPoints(points)}</p>
      <p>{T.waitingText}</p>
    </main>
  );
}

type FinishedContentProps<Current, Question, Mistake> = {
  state: StateOf<'finished', Current, Question, Mistake>;
  exitHref: string;
  mistakeItem: (mistake: Mistake) => ResultMistake;
  reviewEmptyMessage: string;
  onExit: () => void;
  onSearch: () => void;
};

function FinishedContent<Current, Question, Mistake>({
  state,
  exitHref,
  mistakeItem,
  reviewEmptyMessage,
  onExit,
  onSearch,
}: FinishedContentProps<Current, Question, Mistake>) {
  const titleRef = useFocusOnMount();
  const { you, opponent, outcome, reason } = state.view;
  const title = outcomeTitle(outcome);
  const explanation = finishMessage(reason, outcome);

  return (
    <>
      <header className="px-4 pt-3 md:px-6 md:pt-5 lg:px-10">
        <ExitLink href={exitHref} label={T.exitMatch} onExit={onExit} />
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
          emptyMessage={you.correct < MATCH_SIZE ? reviewEmptyMessage : undefined}
          mistakes={you.mistakes.map(mistakeItem)}
          actions={
            <>
              <Button fullWidth onClick={onSearch}>
                {T.searchAnother}
              </Button>
              <a
                href={exitHref}
                onClick={exitLinkHandler(onExit)}
                className={buttonClasses({ variant: 'secondary', fullWidth: true })}
              >
                {T.home}
              </a>
            </>
          }
        />
      </main>
    </>
  );
}
