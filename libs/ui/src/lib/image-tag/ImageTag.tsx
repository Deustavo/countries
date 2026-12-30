'use client';

import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from 'react';
import { cx } from '../cx';

export type ImageTagContent = {
  /** Texto curto, de 2 ou 3 letras. */
  text: string;
  /** O que ele significa; aparece ao passar o mouse, tocar ou focar. */
  tooltip: string;
};

export type ImageTagProps = ImageTagContent & {
  /** `lg` acompanha as imagens grandes, a partir de `md`. */
  size?: 'sm' | 'lg';
  /**
   * Dentro de um botão: a sigla é só visual, e a dica também aparece com o foco nele. Fora de um, a
   * própria sigla é um botão.
   */
  insideButton?: boolean;
};

/**
 * Sigla no canto inferior direito de uma imagem, dentro de um elemento `relative`, com uma dica do
 * que ela significa. O fundo é opaco: o contraste não depende da imagem. Diga o mesmo no nome
 * acessível da imagem.
 *
 * Tocar na sigla só mostra a dica: o clique não chega ao botão em volta. Com o mouse, a dica já
 * apareceu, e o clique vale para ele.
 */
export function ImageTag({ text, tooltip, size = 'sm', insideButton = false }: ImageTagProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement | null>(null);
  const pointerType = useRef('');

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: globalThis.PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const setRef = (element: HTMLElement | null) => {
    ref.current = element;
  };
  const handlers = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setOpen(true);
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') setOpen(false);
    },
    onPointerDown: (event: PointerEvent) => {
      pointerType.current = event.pointerType;
    },
    onClick: (event: MouseEvent) => {
      // `detail` 0 é um clique do teclado, em que a dica já aparece pelo foco.
      if (event.detail === 0 || pointerType.current === 'mouse') return;
      event.stopPropagation();
      setOpen((current) => !current);
    },
  };
  const className = cx(
    'absolute cursor-[inherit] border-ink bg-canvas text-xs font-bold text-ink',
    // Área de toque maior que a sigla; na grande, só para cima e para a esquerda, dentro da imagem.
    "before:absolute before:content-['']",
    // Nas pequenas, encostada no canto e justa ao texto, para não cobrir um brasão à direita.
    size === 'sm' &&
      'right-px bottom-px rounded-tl-xs border-t border-l px-0.5 leading-3.5 before:-inset-1.5',
    size === 'lg' &&
      'right-1 bottom-1 rounded-xs border px-0.5 leading-3.5 before:-top-3 before:right-0 before:bottom-0 before:-left-3 md:right-2 md:bottom-2 md:px-2 md:text-xl md:leading-7',
    !insideButton && 'focus-visible:outline-4 focus-visible:outline-brand',
  );
  const content = (
    <>
      <span data-image-tag="">{text}</span>{' '}
      <span
        aria-hidden="true"
        data-image-tag-tooltip=""
        className={cx(
          'pointer-events-none absolute right-0 bottom-full z-10 mb-1 rounded-button bg-ink px-2 py-1 text-sm leading-tight font-semibold text-canvas',
          // Em telas estreitas, uma palavra por linha: numa só, ela sairia pela borda esquerda.
          size === 'sm' ? 'w-min text-center md:w-max' : 'w-max',
          !open && 'invisible in-focus-visible:visible',
        )}
      >
        {tooltip}
      </span>
    </>
  );

  return insideButton ? (
    <span ref={setRef} aria-hidden="true" className={className} {...handlers}>
      {content}
    </span>
  ) : (
    <button
      ref={setRef}
      type="button"
      aria-label={`${text} ${tooltip}`}
      className={className}
      {...handlers}
    >
      {content}
    </button>
  );
}
