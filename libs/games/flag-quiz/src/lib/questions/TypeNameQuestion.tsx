import { Button, cx, TextField } from '@countries/ui';
import { type FormEvent, type Ref, useRef, useState } from 'react';
import type { TextQuestion } from '../round';
import type { AnswerRecord } from '../round-state';
import { ANSWER_CELL, FlagPrompt, QuestionTitle } from './layout';

export type TypeNameQuestionProps = {
  question: TextQuestion;
  answer?: AnswerRecord;
  /** Recebe o foco a cada pergunta, no lugar do título. */
  fieldRef?: Ref<HTMLInputElement>;
  onSubmit: (text: string) => void;
  onGiveUp: () => void;
};

/** "Escrever o nome": uma bandeira e um campo de texto. Use uma `key` por pergunta. */
export function TypeNameQuestion({
  question,
  answer,
  fieldRef,
  onSubmit,
  onGiveUp,
}: TypeNameQuestionProps) {
  const [text, setText] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const answered = answer !== undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (answered) return;
    if (text.trim()) onSubmit(text);
    // Sem texto não há o que avaliar: o foco volta ao campo.
    else formRef.current?.querySelector('input')?.focus();
  };

  return (
    <>
      <QuestionTitle>Escreva o nome do país desta bandeira</QuestionTitle>
      <FlagPrompt country={question.answer} answer={answer} />
      <form ref={formRef} onSubmit={submit} className={cx('grid gap-4 short:gap-3', ANSWER_CELL)}>
        <TextField
          ref={fieldRef}
          label="Nome do país da bandeira"
          value={text}
          onChange={setText}
          status={!answer ? 'idle' : answer.correct ? 'success' : 'error'}
          readOnly={answered}
          // O navegador não pode sugerir nem corrigir a resposta.
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="done"
          // Ao receber o foco no celular, o campo não deixa a bandeira fora da tela.
          className="max-md:[&_input]:scroll-mt-96"
        />
        <div className="grid grid-cols-2 gap-3">
          <Button type="submit" aria-disabled={answered || undefined}>
            Verificar
          </Button>
          <Button
            variant="secondary"
            aria-disabled={answered || undefined}
            onClick={answered ? undefined : onGiveUp}
          >
            Não sei
          </Button>
        </div>
      </form>
    </>
  );
}
