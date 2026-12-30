import { cx, OptionButton } from '@countries/ui';
import type { Ref } from 'react';
import type { ChoiceQuestion } from '../round';
import type { AnswerRecord } from '../round-state';
import { ANSWER_CELL, FlagPrompt, QuestionTitle } from './layout';
import { optionState } from './option-state';

export type FlagToNameQuestionProps = {
  question: ChoiceQuestion;
  answer?: AnswerRecord;
  titleRef?: Ref<HTMLHeadingElement>;
  onSelect: (code: string) => void;
};

/** "Escolher o país": uma bandeira e 4 nomes. */
export function FlagToNameQuestion({
  question,
  answer,
  titleRef,
  onSelect,
}: FlagToNameQuestionProps) {
  return (
    <>
      <QuestionTitle ref={titleRef}>Qual é o país desta bandeira?</QuestionTitle>
      <FlagPrompt country={question.answer} answer={answer} />
      <div
        role="group"
        aria-label="Opções de resposta"
        className={cx('grid gap-3 short:gap-2', ANSWER_CELL)}
      >
        {question.options.map((option, i) => (
          <OptionButton
            key={option.code}
            label={option.name}
            shortcut={i + 1}
            state={optionState(option, answer)}
            onSelect={() => onSelect(option.code)}
          />
        ))}
      </div>
    </>
  );
}
