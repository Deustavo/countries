import { render, screen } from '@testing-library/react';
import { Countdown } from './Countdown';

describe('Countdown', () => {
  it.each([
    [120, '2:00', '2 minutos'],
    [90, '1:30', '1 minuto e 30 segundos'],
    [61, '1:01', '1 minuto e 1 segundo'],
    [9.9, '0:09', '9 segundos'],
    [0, '0:00', '0 segundos'],
    [-3, '0:00', '0 segundos'],
  ])('mostra %s s como %s', (seconds, text, spoken) => {
    render(<Countdown seconds={seconds} />);
    const timer = screen.getByRole('timer', { name: `Tempo restante: ${spoken}` });
    expect(timer).toHaveTextContent(text);
  });

  it('só avisa o leitor de tela nos marcos', () => {
    const { rerender } = render(<Countdown seconds={61} />);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    for (const [seconds, text] of [
      [60, '1 minuto'],
      [31, '1 minuto'],
      [30, '30 segundos'],
      [11, '30 segundos'],
      [10, '10 segundos'],
      [3, '10 segundos'],
    ] as const) {
      rerender(<Countdown seconds={seconds} />);
      expect(status).toHaveTextContent(`Tempo restante: ${text}`);
    }
  });

  it('se destaca no fim', () => {
    const { rerender } = render(<Countdown seconds={11} />);
    expect(screen.getByRole('timer')).not.toHaveAttribute('data-urgent');
    rerender(<Countdown seconds={10} />);
    expect(screen.getByRole('timer')).toHaveAttribute('data-urgent');
  });
});
