import { flagUrl } from '@countries/countries';
import { cx, ImageOptionButton } from '@countries/ui';
import { type Ref, useId } from 'react';
import type { ChoiceQuestion } from '../round';
import type { AnswerRecord } from '../round-state';
import { ANSWER_CELL, AnswerStamp, PROMPT_CELL, QuestionTitle } from './layout';
import { optionState } from './option-state';

export type NameToFlagQuestionProps = {
  question: ChoiceQuestion;
  answer?: AnswerRecord;
  titleRef?: Ref<HTMLHeadingElement>;
  onSelect: (code: string) => void;
};

/** "Escolher a bandeira": o nome de um país e 4 bandeiras. */
export function NameToFlagQuestion({
  question,
  answer,
  titleRef,
  onSelect,
}: NameToFlagQuestionProps) {
  const nameId = useId();
  return (
    <>
      <QuestionTitle ref={titleRef} describedBy={nameId}>
        Qual é a bandeira deste país?
      </QuestionTitle>
      {/* O lugar do carimbo é reservado: no celular, ao lado do nome; no desktop, abaixo dele. */}
      <div
        className={cx(
          'relative flex min-h-26 min-w-0 items-center gap-3 md:block md:min-h-0 md:text-center',
          PROMPT_CELL,
        )}
      >
        <p
          id={nameId}
          className="min-w-0 flex-1 text-3xl leading-tight font-bold wrap-break-word short:text-2xl max-[24rem]:text-xl max-[24rem]:hyphens-auto max-[24rem]:[hyphenate-limit-chars:10_4_4] md:text-4xl md:text-balance lg:text-5xl"
        >
          {question.answer.name}
        </p>
        <div className="flex w-38 shrink-0 justify-center md:absolute md:inset-x-0 md:top-full md:w-auto md:pt-12">
          {answer && (
            <AnswerStamp
              answer={answer}
              // Compacto no celular: mais alto que o lugar reservado, ele empurraria as opções.
              className="max-md:max-w-38! max-md:-rotate-6! max-md:px-2.5! max-md:py-1! max-md:text-base!"
            />
          )}
        </div>
      </div>
      <div
        role="group"
        aria-label="Opções de resposta"
        className={cx('grid grid-cols-2 gap-3 short:gap-2', ANSWER_CELL)}
      >
        {question.options.map((option, i) => (
          <ImageOptionButton
            key={option.code}
            // O nome do país só depois da resposta: antes, ele a entregaria.
            label={answer ? option.name : `Bandeira ${i + 1}`}
            imageSrc={flagUrl(option.code)}
            shortcut={i + 1}
            state={optionState(option, answer)}
            onSelect={() => onSelect(option.code)}
          />
        ))}
      </div>
    </>
  );
}
