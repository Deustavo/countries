import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GearIcon } from '../icons/GearIcon';
import { Button, ButtonCaption, buttonClasses } from './Button';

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

  it('size "compact" troca a altura e a margem lateral', () => {
    render(<Button size="compact">Encerrar</Button>);
    const button = screen.getByRole('button', { name: 'Encerrar' });
    expect(button).toHaveClass('min-h-11', 'px-4');
    expect(button).not.toHaveClass('min-h-13');
    expect(button).not.toHaveClass('px-6');
    expect(button).not.toHaveAttribute('size');
    expect(buttonClasses()).toContain('min-h-13');
  });

  it('shape "stacked" empilha o texto e a legenda, com a altura mínima do botão comum', () => {
    render(
      <Button shape="stacked">
        Jogar
        <ButtonCaption id="nivel">Fácil</ButtonCaption>
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Jogar\s*Fácil/ });
    expect(button).toHaveClass('flex-col', 'min-h-13');
    expect(button).not.toHaveClass('gap-2');
    expect(screen.getByText('Fácil')).toHaveClass('text-sm');
    expect(screen.getByText('Fácil')).toHaveAttribute('id', 'nivel');
  });

  it('a legenda vazia continua ocupando a linha', () => {
    const { container } = render(<ButtonCaption />);
    expect(container.firstChild).toHaveClass('block', 'min-h-4');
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
