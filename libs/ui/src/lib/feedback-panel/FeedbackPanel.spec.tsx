import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackPanel } from './FeedbackPanel';

describe('FeedbackPanel', () => {
  it('mostra título, mensagem e anuncia o resultado como status', () => {
    render(
      <FeedbackPanel
        variant="error"
        title="Não foi dessa vez"
        message="Resposta correta: Moldávia"
        onContinue={() => undefined}
      />,
    );
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Não foi dessa vez');
    expect(status).toHaveTextContent('Resposta correta: Moldávia');
  });

  it('chama onContinue ao acionar "Continuar"', async () => {
    const onContinue = vi.fn();
    render(<FeedbackPanel variant="success" title="Mandou bem!" onContinue={onContinue} />);
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it('ignora o Enter mantido pressionado, mas não um novo', async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(<FeedbackPanel variant="success" title="Mandou bem!" onContinue={onContinue} />);
    const button = screen.getByRole('button', { name: 'Continuar' });
    // `fireEvent` devolve falso quando o evento foi cancelado: o navegador não aciona o botão.
    expect(fireEvent.keyDown(button, { key: 'Enter', repeat: true })).toBe(false);
    expect(onContinue).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(true);
    await user.keyboard('{Enter}');
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it('move o foco para "Continuar" ao aparecer', () => {
    render(<FeedbackPanel variant="success" title="Mandou bem!" onContinue={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus();
  });

  it('não move o foco quando autoFocus é falso', () => {
    render(
      <FeedbackPanel
        variant="success"
        title="Mandou bem!"
        autoFocus={false}
        onContinue={() => undefined}
      />,
    );
    expect(screen.getByRole('button', { name: 'Continuar' })).not.toHaveFocus();
  });

  it('usa as cores da variante', () => {
    render(<FeedbackPanel variant="success" title="Mandou bem!" onContinue={() => undefined} />);
    expect(screen.getByRole('region', { name: 'Resultado da resposta' }).className).toContain(
      'bg-success-soft',
    );
  });

  it('com `band`, continua uma faixa colorida em telas largas', () => {
    render(<FeedbackPanel band variant="error" title="Errou" onContinue={() => undefined} />);
    const panel = screen.getByRole('region', { name: 'Resultado da resposta' });
    expect(panel.className).toContain('bg-danger-soft');
    expect(panel.className).not.toContain('md:bg-transparent');
  });

  it('só desliza de baixo no celular; no desktop aparece no lugar', () => {
    render(<FeedbackPanel variant="success" title="Mandou bem!" onContinue={() => undefined} />);
    const panel = screen.getByRole('region', { name: 'Resultado da resposta' });
    expect(panel).toHaveClass('motion-safe:animate-slide-up', 'md:motion-safe:animate-fade-in');
  });
});
