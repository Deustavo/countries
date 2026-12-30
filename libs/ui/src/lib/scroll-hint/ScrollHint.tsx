'use client';

import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '../cx';
import { ChevronIcon } from '../icons/ChevronIcon';

export type ScrollHintProps = {
  /** `top` avisa que há conteúdo acima; `bottom`, abaixo. */
  edge: 'top' | 'bottom';
  /** Primeiro (`top`) ou último (`bottom`) item do conteúdo: o aviso aparece quando ele é cortado. */
  targetRef: RefObject<HTMLElement | null>;
};

/**
 * Esmaecido com uma seta, na borda da área visível, enquanto a página ainda rola naquela direção.
 * É decorativo, não captura cliques e não ocupa espaço.
 *
 * - `top`: coloque antes de todo o conteúdo; ele se prende ao topo da tela.
 * - `bottom`: coloque dentro da barra `sticky` do rodapé; ele fica logo acima dela.
 */
export function ScrollHint({ edge, targetRef }: ScrollHintProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  const measure = useCallback(() => {
    const hint = ref.current?.getBoundingClientRect();
    const target = targetRef.current?.getBoundingClientRect();
    if (!hint || !target) return;
    // Folga de 1 px: as posições podem ser fracionárias.
    setVisible(edge === 'top' ? target.top < hint.top - 1 : target.bottom > hint.bottom + 1);
  }, [edge, targetRef]);

  // Sem dependências: quando a tela em volta muda, o alvo pode mudar de lugar sem mudar de tamanho.
  useEffect(measure);

  useEffect(() => {
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    // O jsdom não tem `ResizeObserver`.
    const observer = 'ResizeObserver' in window ? new ResizeObserver(measure) : undefined;
    observer?.observe(document.body);
    if (targetRef.current) observer?.observe(targetRef.current);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [measure, targetRef]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-scroll-hint={edge}
      data-visible={visible}
      className={cx(
        'pointer-events-none z-10 h-0',
        // Acima da barra, sem cobrir a borda dela.
        edge === 'top' ? 'sticky top-0' : 'absolute inset-x-0 bottom-full mb-px',
      )}
    >
      <div
        className={cx(
          'absolute inset-x-0 flex h-12 justify-center from-canvas via-canvas/80 to-transparent text-ink motion-safe:transition-opacity motion-safe:duration-200',
          edge === 'top' ? 'top-0 items-start bg-linear-to-b' : 'bottom-0 items-end bg-linear-to-t',
          !visible && 'opacity-0',
        )}
      >
        <ChevronIcon className={edge === 'top' ? 'rotate-180' : undefined} />
      </div>
    </div>
  );
}
