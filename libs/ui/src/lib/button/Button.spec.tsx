import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GearIcon } from '../icons/GearIcon';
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

  it('usa a cor de texto que acompanha a marca, e não branco fixo', () => {
    const classes = buttonClasses({ variant: 'primary' }).split(' ');
    expect(classes).toEqual(expect.arrayContaining(['bg-brand-strong', 'text-on-brand']));
    expect(classes).not.toContain('text-white');
  });

  it('shape "square" troca o padding por um tamanho fixo', () => {
    render(
      <Button shape="square" aria-label="Configurar">
        <GearIcon />
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Configurar' });
    expect(button).toHaveClass('size-13', 'shrink-0');
    expect(button).not.toHaveClass('px-6');
    expect(button).not.toHaveAttribute('shape');
    expect(buttonClasses()).toContain('px-6');
  });
});
