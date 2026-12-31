import { cx, FeedbackPanel } from '@countries/ui';
import { useEffect, useRef } from 'react';
import { FlagToNameQuestion } from './questions/FlagToNameQuestion';
import { QUESTION_GRID } from './questions/layout';
import { MatchPairsQuestion } from './questions/MatchPairsQuestion';
import { NameToFlagQuestion } from './questions/NameToFlagQuestion';
import { TypeNameQuestion } from './questions/TypeNameQuestion';
import type { Question, QuizCountry } from './round';
import {
  type AnswerAction,
  type AnswerRecord,
  type PairsProgress,
  shortcutAction,
} from './round-state';

export type QuestionStageProps = {
  /** Posição da pergunta na rodada, a partir de 0. */
  index: number;
  question: Question;
  /** Catálogo inteiro, para saber se a bandeira tem uma parecida. */
  catalog: readonly QuizCountry[];
  pairs: PairsProgress;
  /** Tentativas que restam em "Escrever o nome". */
  attemptsLeft: number;
  /** Se já houve algum nome errado nesta pergunta. */
  missed: boolean;
  /** Só depois da resposta: mostra o feedback. */
  answer?: AnswerRecord;
  /** Texto do feedback abaixo do título. */
  message?: string;
  /** Com ela, a pergunta não responde aos atalhos de teclado (ex.: há uma janela aberta). */
  paused?: boolean;
  onAction: (action: AnswerAction) => void;
  onContinue: () => void;
};

/** Se o usuário está escrevendo: um campo só de leitura, já respondido, não conta. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (target instanceof HTMLInputElement && target.readOnly) return false;
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  );
}

/**
 * A pergunta atual e o feedback dela, com o foco e os atalhos de teclado. Não guarda a rodada: serve
 * ao jogo sozinho e ao online.
 */
export function QuestionStage({
  index,
  question,
  catalog,
  pairs,
  attemptsLeft,
  missed,
  answer,
  message,
  paused = false,
  onAction,
  onContinue,
}: QuestionStageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  /** Só existe em "Escrever o nome", e aí recebe o foco no lugar do título. */
  const fieldRef = useRef<HTMLInputElement>(null);
  const answered = answer !== undefined;

  // A cada nova pergunta, leva o foco ao título para leitores de tela, ou ao campo de texto. Vale também para a
  // primeira: o botão que começou a rodada some, e no início direto a página acabou de abrir.
  useEffect(() => {
    // Na primeira, a folha ainda está subindo: rolar até o título tiraria a tela do lugar.
    if (!answered) (fieldRef.current ?? titleRef.current)?.focus({ preventScroll: index === 0 });
  }, [index, answered]);

  // Atalhos: números respondem, conforme o tipo da pergunta; Enter continua após o feedback.
  useEffect(() => {
    if (paused) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;

      if (!answered) {
        const action = shortcutAction(question, event.key);
        if (action) {
          event.preventDefault();
          onAction(action);
        }
      } else if (event.key === 'Enter') {
        // Com o foco num botão, o Enter já aciona o próprio botão.
        if (event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)
          return;
        event.preventDefault();
        onContinue();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answered, question, paused, onAction, onContinue]);

  const renderQuestion = () => {
    const select = (code: string) => onAction({ type: 'select', code });
    switch (question.type) {
      case 'flag-to-name':
        return (
          <FlagToNameQuestion
            question={question}
            catalog={catalog}
            answer={answer}
            titleRef={titleRef}
            onSelect={select}
          />
        );
      case 'name-to-flag':
        return (
          <NameToFlagQuestion
            question={question}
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
            question={question}
            catalog={catalog}
            answer={answer}
            attemptsLeft={attemptsLeft}
            missed={missed}
            fieldRef={fieldRef}
            onSubmit={(text) => onAction({ type: 'submit-text', text })}
            onGiveUp={() => onAction({ type: 'give-up' })}
          />
        );
      case 'match-pairs':
        return (
          <MatchPairsQuestion
            key={index}
            question={question}
            catalog={catalog}
            progress={pairs}
            titleRef={titleRef}
            onPick={(side, code) => onAction({ type: 'pick', side, code })}
          />
        );
    }
  };

  return (
    <main className={cx('py-3 md:py-6', QUESTION_GRID)}>
      {renderQuestion()}

      {/* Reserva a altura do painel, para ele aparecer sem mexer no resto da tela. No
          celular ele é fixo e cobre também a faixa de código, que completa a reserva. */}
      <div className="row-start-4 min-h-36 short:min-h-26 md:max-lg:grid md:max-lg:content-end md:col-start-2 md:row-start-3 lg:min-h-26">
        {answer && (
          <FeedbackPanel
            key={index}
            className="max-md:fixed max-md:inset-x-0 max-md:bottom-0"
            variant={answer.correct ? 'success' : 'error'}
            title={answer.correct ? 'Mandou bem!' : 'Não foi dessa vez'}
            message={message}
            onContinue={onContinue}
          />
        )}
      </div>
    </main>
  );
}
