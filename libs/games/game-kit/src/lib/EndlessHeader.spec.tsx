import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EndlessHeader } from './EndlessHeader';

describe('EndlessHeader', () => {
  it('mostra o placar e só encerra depois da primeira resposta', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const props = { onExit: vi.fn(), onFinish };
    const { rerender } = render(
      <EndlessHeader {...props} position={1} correct={0} canFinish={false} />,
    );
    const finish = screen.getByRole('button', { name: 'Encerrar' });
    expect(finish).toHaveAttribute('aria-disabled', 'true');
    await user.click(finish);
    expect(onFinish).not.toHaveBeenCalled();

    rerender(<EndlessHeader {...props} position={3} correct={1} canFinish />);
    expect(screen.getByText('Pergunta 3')).toBeInTheDocument();
    expect(screen.getByText('1 acerto')).toBeInTheDocument();
    await user.click(finish);
    expect(onFinish).toHaveBeenCalledOnce();
  });
});
