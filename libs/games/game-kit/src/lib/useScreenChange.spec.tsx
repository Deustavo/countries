import { act, renderHook } from '@testing-library/react';
import { useScreenChange } from './useScreenChange';

describe('useScreenChange', () => {
  it('muda o estado só depois de a tela fechar, e abre outra', () => {
    const next = vi.fn();
    const { result } = renderHook(() => useScreenChange());
    act(() => result.current.closeThen(next));
    expect(result.current.closing).toBe(true);
    expect(next).not.toHaveBeenCalled();
    act(() => result.current.onClosed());
    expect(next).toHaveBeenCalledOnce();
    expect(result.current).toMatchObject({ closing: false, screenKey: 1 });
  });

  it('ao sair, a tela fica fechada; volta se a página reaparecer', () => {
    const { result } = renderHook(() => useScreenChange());
    act(() => result.current.closeAndLeave(() => undefined));
    act(() => result.current.onClosed());
    expect(result.current).toMatchObject({ closing: true, screenKey: 0 });
    act(() => void window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    expect(result.current).toMatchObject({ closing: false, screenKey: 1 });
  });
});
