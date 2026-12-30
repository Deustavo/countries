import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OptionButton, type OptionButtonState } from './OptionButton';

describe('OptionButton', () => {
  it('no estado idle é um botão habilitado e chama onSelect', async () => {
    const onSelect = vi.fn();
    render(<OptionButton label="Brasil" shortcut={1} onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /Brasil/ });
    expect(button).not.toHaveAttribute('aria-disabled');
    expect(button).toHaveAttribute('aria-keyshortcuts', '1');
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('mostra o número do atalho sem fazer parte do nome acessível', () => {
    render(<OptionButton label="Brasil" shortcut={3} />);
    expect(screen.getByText('3')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button')).toHaveAccessibleName('Brasil');
  });

  it.each<OptionButtonState>(['selected-correct', 'selected-wrong', 'reveal-correct', 'disabled'])(
    'no estado %s fica aria-disabled e ignora cliques',
    async (state) => {
      const onSelect = vi.fn();
      render(<OptionButton label="Brasil" state={state} onSelect={onSelect} />);
      const button = screen.getByRole('button', { name: /Brasil/ });
      expect(button).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(button);
      expect(onSelect).not.toHaveBeenCalled();
    },
  );

  it('anuncia o resultado para leitores de tela', () => {
    const { rerender } = render(<OptionButton label="Brasil" state="selected-wrong" />);
    expect(screen.getByRole('button')).toHaveAccessibleName(
      /^Brasil\s*\(sua resposta, incorreta\)$/,
    );
    rerender(<OptionButton label="Brasil" state="reveal-correct" />);
    expect(screen.getByRole('button')).toHaveAccessibleName(/^Brasil\s*\(resposta correta\)$/);
  });

  it.each<[OptionButtonState, string | null]>([
    ['idle', null],
    ['selected-correct', 'certa'],
    ['selected-wrong', 'sua resposta'],
    ['reveal-correct', 'certa'],
    ['disabled', null],
  ])('no estado %s o texto visível do resultado é %s', (state, text) => {
    render(<OptionButton label="Brasil" state={state} />);
    for (const candidate of ['certa', 'sua resposta']) {
      const visible = screen.queryByText(candidate);
      if (candidate === text) expect(visible).toHaveAttribute('aria-hidden', 'true');
      else expect(visible).not.toBeInTheDocument();
    }
  });

  it.each<[OptionButtonState, string]>([
    ['idle', 'attached'],
    ['selected-correct', 'detached'],
    ['selected-wrong', 'detached'],
    ['reveal-correct', 'attached'],
    ['disabled', 'attached'],
  ])('no estado %s o canhoto fica %s', (state, stub) => {
    const { container } = render(<OptionButton label="Brasil" shortcut={1} state={state} />);
    expect(container.querySelector('[data-ticket-stub]')).toHaveAttribute('data-ticket-stub', stub);
  });

  it('sem atalho não há canhoto, e o resultado continua à vista', () => {
    const { container } = render(<OptionButton label="Brasil" state="selected-correct" />);
    expect(container.querySelector('[data-ticket-stub]')).toBeNull();
    expect(screen.getByText('certa')).toBeInTheDocument();
  });

  it('anima a opção correta revelada só quando o movimento é permitido', () => {
    render(<OptionButton label="Brasil" state="reveal-correct" />);
    const cls = screen.getByRole('button').className;
    expect(cls).toContain('motion-safe:animate-bounce-reveal');
    expect(cls).toContain('motion-reduce:ring-4');
  });
});
