import { render, screen } from '@testing-library/react';
import { Stamp } from './Stamp';

describe('Stamp', () => {
  it('fica fora da leitura e não captura cliques', () => {
    render(<Stamp tone="success" title="Visto concedido" detail="Brasil" />);
    const stamp = screen.getByText('Visto concedido');
    expect(stamp).toHaveAttribute('aria-hidden', 'true');
    expect(stamp).toHaveClass('pointer-events-none');
    expect(stamp).toContainElement(screen.getByText('Brasil'));
  });

  it.each([
    ['success', 'text-success-ink'],
    ['danger', 'text-danger-ink'],
  ] as const)('usa a cor do tom %s', (tone, colorClass) => {
    render(<Stamp tone={tone} title="Visto" />);
    expect(screen.getByText('Visto')).toHaveClass(colorClass);
  });

  it('só anima com movimento permitido e aceita a posição de quem usa', () => {
    render(<Stamp tone="danger" title="Visto negado" className="absolute right-0" />);
    const stamp = screen.getByText('Visto negado');
    expect(stamp).toHaveClass('motion-safe:animate-stamp', 'absolute', 'right-0');
    expect(stamp).not.toHaveClass('animate-stamp');
  });

  it('não cria a linha de detalhe quando não há detalhe', () => {
    render(<Stamp tone="success" title="Visto concedido" />);
    expect(screen.getByText('Visto concedido').querySelector('small')).toBeNull();
  });
});
