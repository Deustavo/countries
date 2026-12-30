import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExitLink, GameSheet } from './GameSheet';

describe('GameSheet', () => {
  it('fechando, não responde a nada e avisa quando terminou', async () => {
    const onClosed = vi.fn();
    const { container, rerender } = render(<GameSheet onClosed={onClosed}>oi</GameSheet>);
    expect(onClosed).not.toHaveBeenCalled();
    rerender(
      <GameSheet closing onClosed={onClosed}>
        oi
      </GameSheet>,
    );
    expect(container.querySelector('[data-game-sheet]')).toHaveAttribute('inert');
    await vi.waitFor(() => expect(onClosed).toHaveBeenCalledOnce());
  });

  it('o link de saída chama `onExit` no lugar da navegação', async () => {
    const onExit = vi.fn();
    render(<ExitLink href="/" label="Sair do jogo" onExit={onExit} />);
    await userEvent.click(screen.getByRole('link', { name: 'Sair do jogo' }));
    expect(onExit).toHaveBeenCalledOnce();
  });
});
