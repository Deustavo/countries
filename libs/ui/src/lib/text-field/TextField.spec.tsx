import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { TextField, type TextFieldProps } from './TextField';

function Controlled(props: Partial<TextFieldProps>) {
  const [value, setValue] = useState('');
  return <TextField label="Nome do país" {...props} value={value} onChange={setValue} />;
}

describe('TextField', () => {
  it('é uma caixa de texto com o rótulo visível como nome acessível', () => {
    render(<TextField label="Nome do país" value="Japão" />);
    expect(screen.getByRole('textbox', { name: 'Nome do país' })).toHaveValue('Japão');
    expect(screen.getByText('Nome do país')).toBeVisible();
  });

  it('chama onChange com o texto digitado', async () => {
    render(<Controlled />);
    await userEvent.type(screen.getByRole('textbox'), 'Japão');
    expect(screen.getByRole('textbox')).toHaveValue('Japão');
  });

  it('repassa a ref e os atributos ao campo', () => {
    const ref = createRef<HTMLInputElement>();
    render(<TextField ref={ref} label="Nome" value="" autoComplete="off" spellCheck={false} />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveAttribute('autocomplete', 'off');
    expect(ref.current).toHaveAttribute('spellcheck', 'false');
  });

  it('os estados mudam a cor e o ícone, e só o erro marca o campo como inválido', () => {
    const { rerender } = render(<TextField label="Nome" value="x" />);
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveAttribute('aria-invalid');

    rerender(<TextField label="Nome" value="x" status="success" />);
    expect(input).toHaveClass('bg-success-soft');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('✓')).toHaveAttribute('aria-hidden', 'true');

    rerender(<TextField label="Nome" value="x" status="error" />);
    expect(input).toHaveClass('bg-danger-soft');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('✕')).toHaveAttribute('aria-hidden', 'true');
  });

  it('treme só no erro, e não treme com shakeOnError desligado', () => {
    const { rerender } = render(<TextField label="Nome" value="x" />);
    const box = screen.getByRole('textbox').parentElement;
    expect(box).not.toHaveClass('motion-safe:animate-shake');

    rerender(<TextField label="Nome" value="x" status="error" />);
    expect(box).toHaveClass('motion-safe:animate-shake');

    rerender(<TextField label="Nome" value="x" status="error" shakeOnError={false} />);
    expect(box).not.toHaveClass('motion-safe:animate-shake');

    rerender(<TextField label="Nome" value="x" status="success" />);
    expect(box).not.toHaveClass('motion-safe:animate-shake');
  });

  it('o texto de apoio descreve o campo e é anunciado quando muda', () => {
    const { rerender } = render(<TextField label="Nome" value="" hint="Até 20 letras" />);
    const hint = screen.getByRole('status');
    expect(hint).toHaveTextContent('Até 20 letras');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Até 20 letras');

    rerender(<TextField label="Nome" value="x" status="error" hint="Nome errado" />);
    expect(screen.getByRole('status')).toBe(hint);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Nome errado');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('com o texto de apoio vazio, a linha continua reservada', () => {
    render(<TextField label="Nome" value="" hint="" />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByRole('status')).toHaveClass('min-h-5');
  });

  it('o texto de apoio se soma à descrição de quem usa', () => {
    render(
      <>
        <p id="regra">Em português</p>
        <TextField label="Nome" value="" hint="Até 20 letras" aria-describedby="regra" />
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Em português Até 20 letras');
  });

  it('sem texto de apoio, não há linha nem descrição', () => {
    render(<TextField label="Nome" value="" />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('com readOnly, continua focável, mas não aceita mudanças', async () => {
    render(<Controlled readOnly />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'Japão');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
  });
});
