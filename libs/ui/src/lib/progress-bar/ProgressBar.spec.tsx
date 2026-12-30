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

  describe('com resultados', () => {
    const marks = () =>
      [...screen.getByRole('progressbar').children].map((m) => m.getAttribute('data-mark'));

    it('distingue acerto, erro, atual e pendente', () => {
      render(<ProgressBar value={2} max={10} results={[true, false]} />);
      expect(marks()).toEqual(['correct', 'wrong', 'current', ...Array(7).fill('pending')]);
      const classes = [...screen.getByRole('progressbar').children].map((m) => m.className);
      expect(new Set(classes).size).toBe(4);
      expect(classes[1]).toContain('repeating-linear-gradient');
    });

    it('não destaca o item seguinte enquanto o atual já tem resultado', () => {
      render(<ProgressBar value={2} max={4} current={1} results={[true, false]} />);
      expect(marks()).toEqual(['correct', 'wrong', 'pending', 'pending']);
    });

    it('sem marca atual quando tudo foi feito', () => {
      render(<ProgressBar value={3} max={3} results={[true, true, false]} />);
      expect(marks()).toEqual(['correct', 'correct', 'wrong']);
    });

    it('mantém um único progressbar, com os mesmos valores e sem itens de lista', () => {
      render(<ProgressBar value={2} max={10} results={[true, false]} label="Progresso" />);
      const bar = screen.getByRole('progressbar', { name: 'Progresso' });
      expect(bar).toHaveAttribute('aria-valuenow', '2');
      expect(bar).toHaveAttribute('aria-valuemax', '10');
      expect(bar).toHaveAttribute('aria-valuetext', '2 de 10');
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });

    it('usa a barra contínua com mais de 10 itens', () => {
      render(<ProgressBar value={2} max={11} results={[true, false]} />);
      expect(marks()).toEqual([null]);
    });

    it('usa a barra contínua sem resultados', () => {
      render(<ProgressBar value={2} max={10} />);
      expect(marks()).toEqual([null]);
    });
  });
});
