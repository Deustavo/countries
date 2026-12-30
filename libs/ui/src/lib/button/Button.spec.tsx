import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button, buttonClasses } from './Button';

describe('Button', () => {
  it('renderiza um botão do tipo "button" por padrão', () => {
    render(<Button>Continuar</Button>);
    const button = screen.getByRole('button', { name: 'Continuar' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it('chama onClick ao clicar', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Jogar</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Jogar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('aplica as classes da variante', () => {
    expect(buttonClasses({ variant: 'success' })).toContain('bg-success-strong');
    expect(buttonClasses({ fullWidth: true })).toContain('w-full');
  });
});
