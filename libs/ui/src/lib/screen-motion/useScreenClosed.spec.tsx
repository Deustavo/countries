import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useScreenClosed } from './useScreenClosed';

/** Elemento com uma animação que só termina quando `finish` é chamado. */
function movingElement() {
  let finish: () => void = () => undefined;
  const finished = new Promise<void>((resolve) => (finish = resolve));
  const element = document.createElement('div');
  element.getAnimations = () => [{ finished } as unknown as Animation];
  return { ref: { current: element }, finish };
}

describe('useScreenClosed', () => {
  it('avisa só depois que a descida termina', async () => {
    const { ref, finish } = movingElement();
    const onClosed = vi.fn();
    await act(async () => void renderHook(() => useScreenClosed(ref, true, onClosed)));
    expect(onClosed).not.toHaveBeenCalled();
    await act(async () => finish());
    expect(onClosed).toHaveBeenCalledOnce();
  });

  it('não avisa com a tela aberta, e avisa na hora quando não há animação', async () => {
    const ref = { current: document.createElement('div') };
    const onClosed = vi.fn();
    const { rerender } = renderHook(({ closing }) => useScreenClosed(ref, closing, onClosed), {
      initialProps: { closing: false },
    });
    await act(async () => undefined);
    expect(onClosed).not.toHaveBeenCalled();
    await act(async () => rerender({ closing: true }));
    expect(onClosed).toHaveBeenCalledOnce();
  });
});
