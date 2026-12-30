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

  it('com readOnly, continua focável, mas não aceita mudanças', async () => {
    render(<Controlled readOnly />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'Japão');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('');
  });
});
