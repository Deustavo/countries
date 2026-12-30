import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { OptionButtonState } from '../option-button/option-status';
import { ImageOptionButton } from './ImageOptionButton';

const props = { label: 'Bandeira 1', imageSrc: '/flags/br.svg', shortcut: 1 };

describe('ImageOptionButton', () => {
  it('é um botão com o rótulo só como nome acessível, e chama onSelect', async () => {
    const onSelect = vi.fn();
    render(<ImageOptionButton {...props} onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: 'Bandeira 1' });
    expect(button).toHaveAttribute('aria-keyshortcuts', '1');
    expect(button).not.toHaveAttribute('aria-disabled');
    expect(button).toHaveTextContent(/^1$/);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/flags/br.svg');
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it.each<[OptionButtonState, string]>([
    ['idle', 'attached'],
    ['selected-correct', 'detached'],
    ['selected-wrong', 'detached'],
    ['reveal-correct', 'attached'],
    ['disabled', 'attached'],
  ])('no estado %s o canhoto fica %s', (state, stub) => {
    const { container } = render(<ImageOptionButton {...props} state={state} />);
    expect(container.querySelector('[data-ticket-stub]')).toHaveAttribute('data-ticket-stub', stub);
  });

  it('mostra a sigla sobre a imagem, fora do nome acessível', () => {
    render(
      <ImageOptionButton
        {...props}
        label="Bandeira 1, da Europa"
        imageTag={{ text: 'EU', tooltip: 'Continente: Europa' }}
      />,
    );
    expect(screen.getByText('EU')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAccessibleName('Bandeira 1, da Europa');
  });

  it('sem atalho não há canhoto, e o resultado continua à vista', () => {
    const { container } = render(
      <ImageOptionButton {...props} shortcut={undefined} state="selected-correct" />,
    );
    expect(container.querySelector('[data-ticket-stub]')).toBeNull();
    expect(screen.getByText('certa')).toBeInTheDocument();
  });

  it.each<[OptionButtonState, string | null, RegExp]>([
    ['selected-correct', 'certa', /^Bandeira 1\s*\(sua resposta, correta\)$/],
    ['selected-wrong', 'sua resposta', /^Bandeira 1\s*\(sua resposta, incorreta\)$/],
    ['reveal-correct', 'certa', /^Bandeira 1\s*\(resposta correta\)$/],
    ['disabled', null, /^Bandeira 1$/],
  ])('no estado %s mostra o resultado e ignora cliques', async (state, text, name) => {
    const onSelect = vi.fn();
    render(<ImageOptionButton {...props} state={state} onSelect={onSelect} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAccessibleName(name);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    for (const candidate of ['certa', 'sua resposta']) {
      expect(screen.queryAllByText(candidate)).toHaveLength(candidate === text ? 1 : 0);
    }
    await userEvent.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
