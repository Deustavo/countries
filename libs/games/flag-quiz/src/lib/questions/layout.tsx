import { flagUrl, type Region } from '@countries/countries';
import { cx, FlagImage, Stamp } from '@countries/ui';
import type { ReactNode, Ref } from 'react';
import { continentTag, flagLabel } from '../continent-hint';
import type { AnswerRecord } from '../round-state';
import type { QuizCountry } from '../round';

/** Espaço entre as duas páginas: com ele igual em todas as telas, a dobra cai no meio. */
export const SPREAD_GAP = 'md:gap-x-14 lg:gap-x-20 xl:gap-x-28';
/** Margens e colunas do cabeçalho e da pergunta. */
export const SPREAD_COLUMNS = cx('px-4 md:grid-cols-2 md:px-6 lg:px-10', SPREAD_GAP);
/**
 * Uma coluna no celular; a partir de `md`, a pergunta à esquerda e o resto à direita, com o
 * título no alto e o feedback no pé da página: a linha das opções fica com a sobra.
 */
export const QUESTION_GRID = cx(
  'grid flex-1 content-start gap-y-4 short:gap-y-3 md:grid-rows-[auto_1fr_auto] md:content-stretch',
  SPREAD_COLUMNS,
);
/** Em celulares baixos, a bandeira encolhe para o painel de feedback não cobrir as opções. */
export const FLAG_WIDTH =
  'mx-auto w-full max-w-60 short:max-w-[clamp(8rem,(100svh_-_29.5rem)*4/3,15rem)] md:max-w-lg';
/** O que é perguntado: no alto, no celular, e na página esquerda, no desktop. */
export const PROMPT_CELL = 'row-start-1 md:col-start-1 md:row-span-2 md:self-center';
/** Onde se responde: abaixo do título. */
export const ANSWER_CELL = 'content-start row-start-3 md:col-start-2 md:row-start-2';

export type QuestionTitleProps = {
  /** Recebe o foco a cada pergunta. */
  ref?: Ref<HTMLHeadingElement>;
  /** Id do texto que completa a pergunta, lido junto com o título. */
  describedBy?: string;
  className?: string;
  children: ReactNode;
};

export function QuestionTitle({ ref, describedBy, className, children }: QuestionTitleProps) {
  return (
    <h1
      ref={ref}
      tabIndex={-1}
      aria-describedby={describedBy}
      // A margem de rolagem cobre o que no celular fica acima do título: ao receber o foco,
      // ele não o deixa fora da tela.
      className={cx(
        'text-2xl leading-tight font-bold outline-none short:text-lg max-md:scroll-mt-80 md:text-3xl lg:pb-4',
        className ?? 'row-start-2 md:col-start-2 md:row-start-1',
      )}
    >
      {children}
    </h1>
  );
}

/** Carimbo da resposta. É decorativo: o resultado também está nas opções e no feedback. */
export function AnswerStamp({ answer, className }: { answer: AnswerRecord; className?: string }) {
  return (
    <Stamp
      tone={answer.correct ? 'success' : 'danger'}
      title={answer.correct ? 'Visto concedido' : 'Visto negado'}
      detail={answer.question.answer.name}
      className={className}
    />
  );
}

export type FlagPromptProps = {
  country: QuizCountry;
  /** Continente a mostrar na bandeira, se ele desempata. */
  hint?: Region;
  answer?: AnswerRecord;
};

/** Bandeira da pergunta, que recebe o carimbo depois da resposta. */
export function FlagPrompt({ country, hint, answer }: FlagPromptProps) {
  return (
    <div className={cx('relative', FLAG_WIDTH, PROMPT_CELL)}>
      <FlagImage
        // key força recriar a <img>, evitando mostrar a bandeira anterior enquanto a nova carrega
        key={country.code}
        src={flagUrl(country.code)}
        alt={flagLabel('Bandeira a identificar', hint)}
        imageTag={continentTag(hint)}
      />
      {answer && (
        <AnswerStamp
          answer={answer}
          className="absolute right-0 bottom-2 md:-right-3 md:bottom-0"
        />
      )}
    </div>
  );
}
