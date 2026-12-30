import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('expõe valor, mínimo e máximo para tecnologias assistivas', () => {
    render(<ProgressBar value={4} max={10} label="Progresso da rodada" />);
    const bar = screen.getByRole('progressbar', { name: 'Progresso da rodada' });
    expect(bar).toHaveAttribute('aria-valuenow', '4');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '10');
    expect(bar).toHaveAttribute('aria-valuetext', '4 de 10');
  });

  it('preenche proporcionalmente ao valor', () => {
    render(<ProgressBar value={4} max={10} />);
    const fill = screen.getByRole('progressbar').firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('40%');
  });

  it('limita o valor ao intervalo [0, max]', () => {
    render(<ProgressBar value={15} max={10} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '10');
  });
});
