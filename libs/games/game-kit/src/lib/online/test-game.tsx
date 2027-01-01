/**
 * Jogo de mentira, só para testar e mostrar o modo online genérico sem depender de um jogo de verdade:
 * a pergunta pede um país entre opções escritas, e "Tocar" conta toques sem responder (para ações
 * repetidas). Não é exportado.
 */
import { flagUrl } from '@countries/countries';
import { Button, cx } from '@countries/ui';
import { useEffect, useRef } from 'react';
import type { MatchGame } from './match-client';
import type { OnlineQuestionProps } from './OnlineMatch';
import { MATCH_SIZE, type MatchView, type OwnProgress, type PlayerMessage } from './protocol';

export type TestQuestion = { prompt: string; options: string[]; correct: string };
export type TestCurrent = {
  question: TestQuestion;
  taps: number;
  answer: { choice: string; correct: boolean } | null;
  points: number | null;
};
export type TestAction = { type: 'choose'; option: string } | { type: 'tap' };
export type TestMistake = { code: string; name: string };
export type TestView = MatchView<TestCurrent, TestQuestion, TestMistake>;
type TestProgress = OwnProgress<TestCurrent, TestQuestion>;

export const TEST_TICKET_KEY = 'countries:test-game:match';
/** Maior opção aceita: o resto é cortado antes de enviar. */
export const MAX_OPTION_LENGTH = 20;

export const QUESTIONS: TestQuestion[] = [
  {
    prompt: 'Qual destes fica na América do Sul?',
    options: ['Peru', 'Laos', 'Mali'],
    correct: 'Peru',
  },
  { prompt: 'Qual destes fica na Ásia?', options: ['Chile', 'Nepal', 'Togo'], correct: 'Nepal' },
];

function testApply(you: TestProgress, message: PlayerMessage<TestAction>): TestProgress {
  const { current, index, next } = you;
  if (!current || message.question !== index) return you;
  if (message.type === 'continue') {
    if (!current.answer || current.points === null) return you;
    if (index + 1 >= MATCH_SIZE) return { ...you, current: null };
    return next
      ? {
          ...you,
          index: index + 1,
          next: null,
          current: { question: next, taps: 0, answer: null, points: null },
        }
      : you;
  }
  if (current.answer) return you;
  const { action } = message;
  if (action.type === 'tap') return { ...you, current: { ...current, taps: current.taps + 1 } };
  const correct = action.option === current.question.correct;
  return {
    ...you,
    results: [...you.results, correct],
    current: { ...current, answer: { choice: action.option, correct } },
  };
}

export const TEST_GAME: MatchGame<TestCurrent, TestQuestion, TestAction> = {
  queuePath: '/queue/test',
  ticketKey: TEST_TICKET_KEY,
  applyLocally: testApply,
  prepareAction: (action) =>
    action.type === 'choose'
      ? { ...action, option: action.option.slice(0, MAX_OPTION_LENGTH) }
      : action,
};

type PlayingView = Extract<TestView, { phase: 'playing' }>;

export function testPlayingView(
  question: TestQuestion | null,
  {
    index = 0,
    current,
    you,
    opponent,
    remainingMs = 120_000,
  }: {
    index?: number;
    current?: Partial<TestCurrent>;
    you?: Partial<PlayingView['you']>;
    opponent?: Partial<PlayingView['opponent']>;
    remainingMs?: number;
  } = {},
): PlayingView {
  return {
    phase: 'playing',
    remainingMs,
    you: {
      index,
      points: 0,
      results: Array.from({ length: index }, () => true),
      current: question && { question, taps: 0, answer: null, points: null, ...current },
      next: null,
      handled: 0,
      ...you,
    },
    opponent: { index: 0, done: false, connected: true, ...opponent },
  };
}

export const testMistakeItem = ({ code, name }: TestMistake) => ({
  id: code,
  imageSrc: flagUrl(code),
  label: name,
});

/** Tela da pergunta do jogo de mentira; `full` a desenha em tela cheia, com o cabeçalho por cima. */
export function TestQuestionScreen({
  current,
  header,
  paused,
  onAction,
  onContinue,
  full = false,
}: OnlineQuestionProps<TestCurrent, TestQuestion, TestAction> & { full?: boolean }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { question, answer } = current;
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [question]);
  return (
    <div className={cx(full && 'flex min-h-dvh flex-col bg-canvas text-ink')}>
      <div className="px-4 md:px-10">{header}</div>
      <main className="flex flex-1 flex-col items-center gap-4 px-4 py-8">
        <h1 ref={titleRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          {question.prompt}
        </h1>
        <div className="flex flex-wrap justify-center gap-3">
          {question.options.map((option) => (
            <Button
              key={option}
              variant="secondary"
              aria-disabled={paused || answer !== null}
              onClick={() => !paused && onAction({ type: 'choose', option })}
            >
              {option}
            </Button>
          ))}
        </div>
        <p role="status">
          {answer && (answer.correct ? 'Certo!' : `Resposta correta: ${question.correct}`)}
          {current.points ? ` +${current.points}` : ''}
        </p>
        {answer && <Button onClick={onContinue}>Continuar</Button>}
      </main>
    </div>
  );
}
