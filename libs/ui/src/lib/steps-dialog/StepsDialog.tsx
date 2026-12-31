'use client';

import { type ReactNode, type Ref, useEffect, useId, useRef, useState } from 'react';
import { Button } from '../button/Button';
import { cx } from '../cx';
import { CloseIcon } from '../icons/CloseIcon';

export type DialogStep = {
  title: string;
  description: string;
  /** Decorativa: não é lida nem recebe foco. O que ela mostra precisa estar em `description`. */
  illustration?: ReactNode;
};

export type StepsDialogProps = {
  open: boolean;
  title: string;
  /** Pelo menos uma. */
  steps: readonly DialogStep[];
  /** Chamado pelo botão da última etapa, pelo "×" e pelo Esc. */
  onClose: () => void;
  backLabel?: string;
  nextLabel?: string;
  /** Texto do botão que fecha a janela, na última etapa. */
  doneLabel?: string;
  closeLabel?: string;
};

function StepContent({ step, position }: { step: DialogStep; position: string }) {
  return (
    <>
      {step.illustration && (
        <div aria-hidden="true" inert className="mb-4">
          {step.illustration}
        </div>
      )}
      <p className="text-sm text-muted">{position}</p>
      <h3 className="text-xl leading-tight font-bold">{step.title}</h3>
      <p className="mt-2">{step.description}</p>
    </>
  );
}

type StepsProps = Omit<StepsDialogProps, 'open' | 'title'> & {
  contentId: string;
  nextRef: Ref<HTMLButtonElement>;
};

function Steps({
  steps,
  onClose,
  backLabel,
  nextLabel,
  doneLabel,
  contentId,
  nextRef,
}: StepsProps) {
  const [index, setIndex] = useState(0);
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;
  const position = (i: number) => `Etapa ${i + 1} de ${steps.length}`;
  const cell = 'col-start-1 row-start-1 min-w-0';

  return (
    <>
      <div className="mt-4 grid">
        {/* Cópias invisíveis de todas as etapas: a maior reserva a altura da janela. */}
        {steps.map((step, i) => (
          <div key={i} aria-hidden="true" className={cx(cell, 'invisible')}>
            <StepContent step={step} position={position(i)} />
          </div>
        ))}
        <div id={contentId} aria-live="polite" aria-atomic="true" className={cell}>
          <div key={index} className="motion-safe:animate-fade-in">
            <StepContent step={steps[index]} position={position(index)} />
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 pb-1">
        {/* Indisponível, e não ausente: quem volta até a primeira etapa não perde o foco. */}
        <Button
          variant="secondary"
          aria-disabled={isFirst || undefined}
          onClick={isFirst ? undefined : () => setIndex(index - 1)}
        >
          {backLabel}
        </Button>
        <Button ref={nextRef} onClick={isLast ? onClose : () => setIndex(index + 1)}>
          {isLast ? doneLabel : nextLabel}
        </Button>
      </div>
    </>
  );
}

/**
 * Janela que explica algo em etapas, uma por vez. É um `<dialog>` modal nativo: prende o foco,
 * bloqueia o resto da página e devolve o foco ao fechar. Abre sempre na primeira etapa, com o
 * foco em avançar, e não muda de tamanho entre elas.
 */
export function StepsDialog({
  open,
  title,
  steps,
  onClose,
  backLabel = 'Voltar',
  nextLabel = 'Próximo',
  doneLabel = 'Entendi',
  closeLabel = 'Fechar',
}: StepsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const contentId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      nextRef.current?.focus({ preventScroll: true });
    } else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={contentId}
      // Esc: quem fecha é `open`. Se o navegador fechasse antes, um Enter logo depois, no botão que
      // abre a janela, chegaria com `open` ainda verdadeiro e se perderia.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // O navegador pode fechar mesmo assim. Quando quem usa fecha por `open`, ele já é falso aqui. O
      // evento chega atrasado: se a janela já reabriu, é da vez anterior.
      onClose={() => {
        if (open && !dialogRef.current?.open) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line-strong bg-canvas p-6 text-ink backdrop:bg-black/60 motion-safe:open:animate-fade-in"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="text-2xl leading-tight font-bold">
          {title}
        </h2>
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="-mt-2 -mr-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-button text-ink hover:bg-brand-soft focus-visible:outline-4 focus-visible:outline-brand"
        >
          <CloseIcon />
        </button>
      </div>
      {/* Montadas só com a janela aberta, as etapas recomeçam da primeira a cada abertura. */}
      {open && (
        <Steps
          steps={steps}
          onClose={onClose}
          backLabel={backLabel}
          nextLabel={nextLabel}
          doneLabel={doneLabel}
          contentId={contentId}
          nextRef={nextRef}
        />
      )}
    </dialog>
  );
}
