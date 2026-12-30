import { render, screen } from '@testing-library/react';
import { Ticket } from './Ticket';

describe('Ticket', () => {
  it.each([
    ['left', 'ticket-left'],
    ['bottom', 'ticket-bottom'],
  ] as const)('com o picote em "%s", corpo e canhoto usam %s', (tear, side) => {
    render(
      <Ticket tear={tear} stub="1">
        Brasil
      </Ticket>,
    );
    expect(screen.getByText('1')).toHaveClass('ticket-stub', side);
    expect(screen.getByText('Brasil')).toHaveClass('ticket-body', side);
  });

  it('o canhoto é decorativo e começa preso', () => {
    render(
      <Ticket tear="left" stub="1">
        Brasil
      </Ticket>,
    );
    const stub = screen.getByText('1');
    expect(stub).toHaveAttribute('aria-hidden', 'true');
    expect(stub).toHaveAttribute('data-ticket-stub', 'attached');
    expect(stub).not.toHaveClass('ticket-detached');
  });

  it('destacado, os dois lados do picote ganham contorno', () => {
    render(
      <Ticket tear="left" stub="1" detached>
        Brasil
      </Ticket>,
    );
    expect(screen.getByText('1')).toHaveAttribute('data-ticket-stub', 'detached');
    expect(screen.getByText('1')).toHaveClass('ticket-detached');
    expect(screen.getByText('Brasil')).toHaveClass('ticket-detached');
  });

  it('sem canhoto é uma peça só, mesmo com `detached`', () => {
    const { container } = render(
      <Ticket tear="left" detached>
        Brasil
      </Ticket>,
    );
    expect(container.querySelector('[data-ticket-stub]')).toBeNull();
    expect(screen.getByText('Brasil')).toHaveClass('ticket-whole');
    expect(screen.getByText('Brasil')).not.toHaveClass('ticket-body', 'ticket-detached');
  });
});
