import { render, screen } from '@testing-library/react';
import { OpponentProgress } from './OpponentProgress';

describe('OpponentProgress', () => {
  it.each([
    ['playing', 'Adversário na pergunta 5 de 10', '5 de 10'],
    ['done', 'Adversário terminou', 'terminou'],
    ['offline', 'Adversário sem conexão, na pergunta 5 de 10', 'sem conexão'],
  ] as const)('%s', (status, spoken, visible) => {
    render(<OpponentProgress position={5} total={10} status={status} />);
    expect(screen.getByText(spoken)).toBeInTheDocument();
    expect(screen.getByText(visible)).toBeInTheDocument();
  });

  it('não interrompe o leitor de tela', () => {
    const { container } = render(<OpponentProgress position={1} total={10} />);
    expect(container.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
  });
});
