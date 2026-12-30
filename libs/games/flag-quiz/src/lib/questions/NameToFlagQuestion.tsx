import { flagUrl } from '@countries/countries';
import { cx, ImageOptionButton } from '@countries/ui';
import { type CSSProperties, type Ref, useId } from 'react';
import { continentHint, continentTag, flagLabel } from '../continent-hint';
import type { ChoiceQuestion, QuizCountry } from '../round';
import type { AnswerRecord } from '../round-state';
import { ANSWER_CELL, AnswerStamp, PROMPT_CELL, QuestionTitle } from './layout';
import { fittedChars, isLongName } from './name-size';
import { optionState } from './option-state';

export type NameToFlagQuestionProps = {
  question: ChoiceQuestion;
  /** Catálogo inteiro, para saber se a bandeira tem uma parecida. */
  catalog: readonly QuizCountry[];
  answer?: AnswerRecord;
  titleRef?: Ref<HTMLHeadingElement>;
  onSelect: (code: string) => void;
};

/** "Escolher a bandeira": o nome de um país e 4 bandeiras. */
export function NameToFlagQuestion({
  question,
  catalog,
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
      {/* O lugar do carimbo, abaixo do nome, é reservado no celular; no desktop, há sobra. */}
      <div className={cx('@container relative min-w-0 text-center', PROMPT_CELL)}>
        <p
          id={nameId}
          style={{ '--name-chars': fittedChars(question.answer.name) } as CSSProperties}
          className={cx(
            'text-[length:min(var(--name-max),100cqi/(var(--name-chars)*0.62))] leading-[1.1] font-bold text-balance wrap-break-word',
            isLongName(question.answer.name)
              ? '[--name-max:2.25rem] short:[--name-max:1.75rem] md:[--name-max:3rem] lg:[--name-max:4rem]'
              : '[--name-max:3.5rem] short:[--name-max:2.75rem] md:[--name-max:5rem] lg:[--name-max:6.5rem]',
          )}
        >
          {question.answer.name}
        </p>
        <div className="flex h-15 items-center justify-center md:absolute md:inset-x-0 md:top-full md:h-auto md:pt-12">
          {answer && (
            <AnswerStamp
              answer={answer}
              // Compacto no celular: mais alto que o lugar reservado, ele cobriria o nome.
              className="max-md:max-w-full! max-md:-rotate-2! max-md:px-2.5! max-md:py-0.5! max-md:text-base! max-md:[&>small]:mt-0 max-md:[&>small]:text-xs"
            />
          )}
        </div>
      </div>
      <div
        role="group"
        aria-label="Opções de resposta"
        className={cx('grid grid-cols-2 gap-3 short:gap-2', ANSWER_CELL)}
      >
        {question.options.map((option, i) => {
          const hint = continentHint(option, question, catalog);
          return (
            <ImageOptionButton
              key={option.code}
              // O nome do país só depois da resposta: antes, ele a entregaria.
              label={flagLabel(answer ? option.name : `Bandeira ${i + 1}`, hint)}
              imageSrc={flagUrl(option.code)}
              imageTag={continentTag(hint)}
              shortcut={i + 1}
              state={optionState(option, answer)}
              onSelect={() => onSelect(option.code)}
            />
          );
        })}
      </div>
    </>
  );
}
