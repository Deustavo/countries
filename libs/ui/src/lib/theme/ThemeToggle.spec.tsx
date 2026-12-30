import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
  it('é um switch "Tema escuro" com o estado em aria-checked', () => {
    const { rerender } = render(<ThemeToggle dark />);
    const control = screen.getByRole('switch', { name: 'Tema escuro' });
    expect(control).toHaveAttribute('aria-checked', 'true');
    rerender(<ThemeToggle dark={false} />);
    expect(control).toHaveAttribute('aria-checked', 'false');
  });

  it('chama onChange com o valor invertido, por clique, Espaço e Enter', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ThemeToggle dark onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    await user.keyboard(' ');
    await user.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([[false], [false], [false]]);
  });
});
