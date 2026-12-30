import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ImageTag } from './ImageTag';

const props = { text: 'EU', tooltip: 'Continente: Europa' };
const tooltip = () => screen.getByText('Continente: Europa');
const tag = () => screen.getByText('EU');

/** Sigla dentro de um botão, como nas opções de resposta. */
function renderInside() {
  const onClick = vi.fn();
  render(
    <button type="button" onClick={onClick}>
      Bandeira 1
      <ImageTag {...props} insideButton />
    </button>,
  );
  return onClick;
}

describe('ImageTag', () => {
  it('tem fundo opaco próprio, com um par de cores de contraste conferido', () => {
    render(<ImageTag {...props} />);
    expect(tag().parentElement).toHaveClass('bg-canvas', 'text-ink');
  });

  it('sozinha, é um botão com a sigla e a dica no nome', () => {
    render(<ImageTag {...props} />);
    expect(screen.getByRole('button', { name: 'EU Continente: Europa' })).toBeInTheDocument();
  });

  it('dentro de um botão, não muda o nome dele nem cria outro', () => {
    renderInside();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button')).toHaveAccessibleName('Bandeira 1');
  });

  it('o mouse mostra a dica ao entrar e a esconde ao sair', async () => {
    const user = userEvent.setup();
    renderInside();
    expect(tooltip()).toHaveClass('invisible');
    await user.hover(tag());
    expect(tooltip()).not.toHaveClass('invisible');
    await user.unhover(tag());
    expect(tooltip()).toHaveClass('invisible');
  });

  it('com o mouse, o clique ainda vale para o botão em volta', async () => {
    const onClick = renderInside();
    await userEvent.click(tag());
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('o toque mostra a dica sem acionar o botão em volta, e tocar fora a esconde', async () => {
    const user = userEvent.setup();
    const onClick = renderInside();
    await user.pointer({ keys: '[TouchA]', target: tag() });
    expect(tooltip()).not.toHaveClass('invisible');
    expect(onClick).not.toHaveBeenCalled();
    await user.pointer({ keys: '[TouchA]', target: document.body });
    expect(tooltip()).toHaveClass('invisible');
  });

  it('tocar de novo esconde a dica', async () => {
    const user = userEvent.setup();
    renderInside();
    await user.pointer({ keys: '[TouchA]', target: tag() });
    await user.pointer({ keys: '[TouchA]', target: tag() });
    expect(tooltip()).toHaveClass('invisible');
  });
});
