'use client';

import { flagUrl } from '@countries/countries';
import {
  formatPoints,
  type MatchSocket,
  OnlineMatch as GenericOnlineMatch,
  type OnlineQuestionProps,
  type TicketStorage,
} from '@countries/game-kit/online';
import { useEffect } from 'react';
import { feedbackMessage } from '../feedback-message';
import { SPREAD_COLUMNS } from '../questions/layout';
import { QuestionStage } from '../QuestionStage';
import type { Question, QuizCountry } from '../round';
import type { AnswerAction } from '../round-state';
import { FLAG_MATCH } from './game';
import { FLAG_CODE_LABEL, FLAG_MATCH_RULES, FLAG_REVIEW_EMPTY } from './messages';
import type { CurrentQuestion } from './protocol';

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

const mistakeItem = (country: QuizCountry) => ({
  id: country.code,
  imageSrc: flagUrl(country.code),
  label: country.name,
});

/**
 * Partida online de bandeiras: o `OnlineMatch` do `game-kit` (busca, contagem, cronômetro, resultado),
 * com a pergunta das bandeiras (`QuestionStage`, a mesma do jogo sozinho).
 */
export function OnlineMatch({ catalog, ...props }: OnlineMatchProps) {
  return (
    <GenericOnlineMatch
      {...props}
      game={FLAG_MATCH}
      rules={FLAG_MATCH_RULES}
      reviewEmptyMessage={FLAG_REVIEW_EMPTY}
      codeLabel={FLAG_CODE_LABEL}
      headerClassName={SPREAD_COLUMNS}
      mistakeItem={mistakeItem}
      renderQuestion={(question) => <FlagQuestion {...question} catalog={catalog} />}
    />
  );
}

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

type FlagQuestionProps = OnlineQuestionProps<CurrentQuestion, Question, AnswerAction> & {
  catalog: readonly QuizCountry[];
};

function FlagQuestion({
  index,
  current,
  you,
  header,
  catalog,
  paused,
  onAction,
  onContinue,
}: FlagQuestionProps) {
  const answer = current.answer ?? undefined;
  // Os pontos chegam um instante depois do acerto: vão no fim, e o espaço guarda o lugar da linha.
  const message =
    answer &&
    [feedbackMessage(answer), current.points ? `+${formatPoints(current.points)}` : undefined]
      .filter(Boolean)
      .join('. ');

  // Adianta as bandeiras da próxima pergunta, para ela já aparecer inteira.
  useEffect(() => {
    if (!you.next) return;
    for (const code of flagCodes(you.next)) new Image().src = flagUrl(code);
  }, [you.next]);

  return (
    <>
      {header}
      <QuestionStage
        index={index}
        question={current.question}
        catalog={catalog}
        pairs={current.pairs}
        attemptsLeft={current.attemptsLeft}
        missed={current.missed}
        answer={answer}
        message={message || (answer?.correct ? '\u00a0' : undefined)}
        paused={paused}
        onAction={onAction}
        onContinue={onContinue}
      />
    </>
  );
}
