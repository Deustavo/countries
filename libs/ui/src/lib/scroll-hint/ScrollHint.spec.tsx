import { act, fireEvent, render } from '@testing-library/react';
import { useRef } from 'react';
import { ScrollHint, type ScrollHintProps } from './ScrollHint';

/** O jsdom não calcula layout: as posições do aviso e do alvo são simuladas. */
function renderHint(edge: ScrollHintProps['edge'], position: { hint: number; target: number }) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const y = this.hasAttribute('data-scroll-hint') ? position.hint : position.target;
    return new DOMRect(0, y, 100, 0);
  });
  function Page() {
    const targetRef = useRef<HTMLDivElement>(null);
    return (
      <>
        <ScrollHint edge={edge} targetRef={targetRef} />
        <div ref={targetRef}>Item</div>
      </>
    );
  }
  const { container } = render(<Page />);
  const hint = container.querySelector('[data-scroll-hint]');
  if (!hint) throw new Error('aviso não encontrado');
  return hint;
}

describe('ScrollHint', () => {
  afterEach(() => vi.restoreAllMocks());

  it('é decorativo e não captura cliques', () => {
    const hint = renderHint('bottom', { hint: 500, target: 900 });
    expect(hint).toHaveAttribute('aria-hidden', 'true');
    expect(hint).toHaveClass('pointer-events-none');
  });

  it.each([
    ['bottom', 'abaixo', 900],
    ['top', 'acima', 100],
  ] as const)('%s: aparece com o alvo %s da borda', (edge, _, target) => {
    expect(renderHint(edge, { hint: 500, target })).toHaveAttribute('data-visible', 'true');
  });

  it.each([
    ['bottom', 100],
    ['bottom', 500.5],
    ['top', 900],
    ['top', 499.5],
  ] as const)('%s: fica escondido com o alvo à vista, em %s', (edge, target) => {
    expect(renderHint(edge, { hint: 500, target })).toHaveAttribute('data-visible', 'false');
  });

  it.each(['scroll', 'resize'])('mede de novo com o evento %s', (event) => {
    const position = { hint: 500, target: 900 };
    const hint = renderHint('bottom', position);
    position.target = 400;
    act(() => void fireEvent(window, new Event(event)));
    expect(hint).toHaveAttribute('data-visible', 'false');
  });
});
