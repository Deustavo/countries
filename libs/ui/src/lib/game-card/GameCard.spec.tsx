import { render, screen } from '@testing-library/react';
import { GameCard } from './GameCard';

describe('GameCard', () => {
  it('mostra título como cabeçalho, descrição e a ação', () => {
    render(
      <GameCard
        title="Bandeiras"
        description="Adivinhe o país."
        action={<a href="/jogos/bandeiras">Jogar</a>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Bandeiras' })).toBeInTheDocument();
    expect(screen.getByText('Adivinhe o país.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Jogar' })).toHaveAttribute('href', '/jogos/bandeiras');
  });

  it('esconde a ilustração de tecnologias assistivas', () => {
    render(
      <GameCard
        title="Bandeiras"
        description="x"
        illustration={<span>🏳️</span>}
        action={<span />}
      />,
    );
    expect(screen.getByText('🏳️').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
