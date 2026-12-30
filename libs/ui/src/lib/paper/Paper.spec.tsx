import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Paper } from './Paper';

function renderPaper(spread?: boolean) {
  render(
    <Paper data-testid="paper" spread={spread}>
      <p>Conteúdo</p>
    </Paper>,
  );
  const paper = screen.getByTestId('paper');
  return { paper, decoration: paper.firstElementChild as HTMLElement };
}

describe('Paper', () => {
  it('marca a superfície e repassa props, classes e ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Paper ref={ref} id="folha" className="p-6" aria-label="Folha" role="group">
        Conteúdo
      </Paper>,
    );
    const paper = screen.getByRole('group', { name: 'Folha' });
    expect(paper).toHaveAttribute('data-surface', 'paper');
    expect(paper).toHaveAttribute('id', 'folha');
    expect(paper).toHaveClass('p-6');
    expect(paper).toHaveTextContent('Conteúdo');
    expect(ref.current).toBe(paper);
  });

  it('corta só a camada decorativa, para não quebrar filhos sticky', () => {
    const { paper, decoration } = renderPaper();
    expect(paper.className).not.toMatch(/overflow-/);
    expect(decoration).toHaveClass('overflow-hidden');
  });

  it('deixa a decoração atrás do conteúdo, sem cliques nem leitura', () => {
    const { paper, decoration } = renderPaper(true);
    expect(paper).toHaveClass('isolate');
    expect(decoration).toHaveClass('-z-10', 'pointer-events-none');
    expect(decoration).toHaveAttribute('aria-hidden', 'true');
    expect(decoration).not.toContainElement(screen.getByText('Conteúdo'));
  });

  it('mostra a dobra só na página dupla e a partir de md', () => {
    const { decoration } = renderPaper(true);
    expect(decoration.querySelector('div')).toHaveClass('hidden', 'md:block');
  });

  it('não tem dobra na página simples', () => {
    const { decoration } = renderPaper();
    expect(decoration.querySelector('div')).toBeNull();
  });
});
