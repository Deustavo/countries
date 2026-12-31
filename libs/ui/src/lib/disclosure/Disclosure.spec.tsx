import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Disclosure } from './Disclosure';

const title = () => screen.getByRole('button', { name: 'Detalhes' });

/** Contêiner apontado por `aria-controls`. */
function content() {
  const element = document.getElementById(title().getAttribute('aria-controls') ?? '');
  if (!element) throw new Error('aria-controls não aponta para um elemento');
  return element;
}

function renderDisclosure(props: { defaultOpen?: boolean; scrollOnOpen?: boolean } = {}) {
  const user = userEvent.setup();
  render(
    <Disclosure title="Detalhes" {...props}>
      <input aria-label="Nome" />
    </Disclosure>,
  );
  return user;
}

describe('Disclosure', () => {
  it('começa fechada, com o conteúdo inerte e sem montar os filhos', () => {
    renderDisclosure();
    expect(title()).toHaveAttribute('type', 'button');
    expect(title()).toHaveAttribute('aria-expanded', 'false');
    expect(content()).toHaveAttribute('inert');
    expect(screen.queryByLabelText('Nome')).not.toBeInTheDocument();
  });

  it('defaultOpen começa aberta, com o conteúdo montado', () => {
    renderDisclosure({ defaultOpen: true });
    expect(title()).toHaveAttribute('aria-expanded', 'true');
    expect(content()).not.toHaveAttribute('inert');
    expect(content()).toContainElement(screen.getByLabelText('Nome'));
  });

  it('o clique alterna, e os filhos continuam montados com o estado ao fechar', async () => {
    const user = renderDisclosure();
    await user.click(title());
    expect(title()).toHaveAttribute('aria-expanded', 'true');
    expect(content()).not.toHaveAttribute('inert');
    const input = screen.getByLabelText('Nome');
    await user.type(input, 'Brasil');

    await user.click(title());
    expect(title()).toHaveAttribute('aria-expanded', 'false');
    expect(content()).toHaveAttribute('inert');
    expect(screen.getByLabelText('Nome')).toBe(input);

    await user.click(title());
    expect(screen.getByLabelText('Nome')).toHaveValue('Brasil');
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Espaço', ' '],
  ])('teclado: %s alterna e o foco continua no título', async (_, key) => {
    const user = renderDisclosure();
    await user.tab();
    expect(title()).toHaveFocus();
    await user.keyboard(key);
    expect(title()).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(key);
    expect(title()).toHaveAttribute('aria-expanded', 'false');
    expect(title()).toHaveFocus();
  });

  describe('rolagem ao abrir', () => {
    // O jsdom não implementa `scrollIntoView`.
    const scrollIntoView = vi.fn();
    beforeEach(() => {
      scrollIntoView.mockClear();
      Element.prototype.scrollIntoView = scrollIntoView;
    });
    afterEach(() => {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    });

    it('scrollOnOpen rola até a seção ao abrir, e não ao fechar', async () => {
      const user = renderDisclosure({ scrollOnOpen: true });
      expect(scrollIntoView).not.toHaveBeenCalled();
      await user.click(title());
      expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        behavior: 'smooth',
        block: 'start',
      });
      expect(scrollIntoView.mock.contexts[0]).toContainElement(title());
      await user.click(title());
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it('se o foco entra durante a abertura, mostra o item com foco, e não o título', async () => {
      let finish = () => undefined as void;
      const finished = new Promise<void>((resolve) => (finish = resolve));
      Element.prototype.getAnimations = () => [{ finished } as unknown as Animation];
      const user = renderDisclosure({
        scrollOnOpen: true,
        children: <input aria-label="Dentro" />,
      });
      await user.click(title());
      await user.tab();
      const field = screen.getByRole('textbox', { name: 'Nome' });
      expect(field).toHaveFocus();
      expect(scrollIntoView).not.toHaveBeenCalled();
      finish();
      await vi.waitFor(() =>
        expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' }),
      );
      expect(scrollIntoView.mock.contexts[0]).toBe(field);
      Reflect.deleteProperty(Element.prototype, 'getAnimations');
    });

    it('não rola ao montar com defaultOpen', async () => {
      renderDisclosure({ scrollOnOpen: true, defaultOpen: true });
      await Promise.resolve();
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it('por padrão, não rola', async () => {
      const user = renderDisclosure();
      await user.click(title());
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
