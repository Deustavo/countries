'use client';

import { type RefObject, useEffect } from 'react';

/**
 * Chama `onClosed` quando o elemento com `screenMotion(closing)` terminou de descer; na hora, com
 * movimento reduzido.
 */
export function useScreenClosed(
  ref: RefObject<HTMLElement | null>,
  closing: boolean,
  onClosed?: () => void,
) {
  useEffect(() => {
    if (!closing) return;
    let active = true;
    // Sem transição (movimento reduzido, jsdom), a lista é vazia e o fim é imediato.
    const animations = ref.current?.getAnimations?.() ?? [];
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active) onClosed?.();
    });
    return () => {
      active = false;
    };
  }, [ref, closing, onClosed]);
}
