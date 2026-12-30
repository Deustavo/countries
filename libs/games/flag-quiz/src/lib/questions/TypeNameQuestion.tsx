import { Button, cx, TextField, type TextFieldStatus } from '@countries/ui';
import { type FormEvent, type Ref, useEffect, useRef, useState } from 'react';
import { attemptsHint } from '../attempts-hint';
import { continentHint } from '../continent-hint';
import type { TextQuestion, QuizCountry } from '../round';
import type { AnswerRecord } from '../round-state';
import { ANSWER_CELL, FlagPrompt, QuestionTitle } from './layout';

export type TypeNameQuestionProps = {
  question: TextQuestion;
  /** Catálogo inteiro, para saber se a bandeira tem uma parecida. */
  catalog: readonly QuizCountry[];
  answer?: AnswerRecord;
  /** Tentativas que ainda restam. */
  attemptsLeft: number;
  /** Se já houve algum nome errado nesta pergunta. */
  missed: boolean;
  /** Recebe o foco a cada pergunta, no lugar do título. */
  fieldRef?: Ref<HTMLInputElement>;
  onSubmit: (text: string) => void;
  onGiveUp: () => void;
};

/** "Escrever o nome": uma bandeira e um campo de texto. Use uma `key` por pergunta. */
export function TypeNameQuestion({
  question,
  catalog,
  answer,
  attemptsLeft,
  missed,
  fieldRef,
  onSubmit,
  onGiveUp,
}: TypeNameQuestionProps) {
  const [text, setText] = useState('');
  /** Se o texto mudou desde o último envio. */
  const [edited, setEdited] = useState(false);
  const [submissions, setSubmissions] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const answered = answer !== undefined;
  const rejected = missed && !edited;
  // O nome errado some do campo, para escrever outro; o da última tentativa fica à vista.
  const value = rejected && !answered ? '' : text;

  // Se o envio não encerrou a pergunta, o foco volta ao campo, para tentar de novo. Sem rolar:
  // nada na tela pode sair do lugar.
  useEffect(() => {
    if (submissions > 0 && !answered)
      formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [submissions, answered]);

  let fieldStatus: TextFieldStatus = rejected ? 'error' : 'idle';
  if (answer) fieldStatus = answer.correct ? 'success' : 'error';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (answered) return;
    setSubmissions((count) => count + 1);
    // Sem texto não há o que avaliar.
    if (!value.trim()) return;
    setEdited(false);
    onSubmit(value);
  };

  const giveUp = () => {
    // Sem isto, o nome errado que já saiu do campo voltaria.
    setText(value);
    onGiveUp();
  };

  return (
    <>
      <QuestionTitle>Escreva o nome do país desta bandeira</QuestionTitle>
      <FlagPrompt
        country={question.answer}
        hint={continentHint(question.answer, question, catalog)}
        answer={answer}
      />
      <form ref={formRef} onSubmit={submit} className={cx('grid gap-4 short:gap-3', ANSWER_CELL)}>
        <TextField
          ref={fieldRef}
          label="Nome do país da bandeira"
          value={value}
          onChange={(next) => {
            setText(next);
            setEdited(true);
          }}
          status={fieldStatus}
          // "Não sei" também termina em erro, mas não é um nome errado.
          shakeOnError={rejected}
          hint={attemptsHint({ left: attemptsLeft, missed, rejected, answered })}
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
            onClick={answered ? undefined : giveUp}
          >
            Não sei
          </Button>
        </div>
      </form>
    </>
  );
}
