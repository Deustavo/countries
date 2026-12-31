'use client';

import { useEffect, useId, useRef } from 'react';
import { Button } from '../button/Button';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  /** Chamado pelo botão de cancelar e pelo Esc. */
  onCancel: () => void;
};

/**
 * Janela que pede confirmação antes de uma ação que descarta algo. É um `<dialog>` modal
 * nativo: prende o foco, bloqueia o resto da página e devolve o foco ao fechar. O foco começa
 * em cancelar, a opção que não perde nada.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      // Esc: quem fecha é `open`. Se o navegador fechasse antes, um Enter logo depois, no botão que
      // abre a janela, chegaria com `open` ainda verdadeiro e se perderia.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      // O navegador pode fechar mesmo assim. Quando quem usa fecha por `open`, ele já é falso aqui. O
      // evento chega atrasado: se a janela já reabriu, é da vez anterior.
      onClose={() => {
        if (open && !dialogRef.current?.open) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line-strong bg-canvas p-6 text-ink backdrop:bg-black/60 motion-safe:open:animate-fade-in"
    >
      <h2 id={titleId} className="text-2xl leading-tight font-bold">
        {title}
      </h2>
      <p id={messageId} className="mt-2">
        {message}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Button fullWidth onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant="secondary" fullWidth onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
