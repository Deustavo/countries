import { render, screen, within } from '@testing-library/react';
import { ResultSummary, resultHeadline } from './ResultSummary';

describe('ResultSummary', () => {
  it('mostra "N de total" acertos', () => {
    render(<ResultSummary correct={7} total={10} mistakes={[]} />);
    expect(screen.getByText(/de 10 acertos/)).toHaveTextContent('7 de 10 acertos');
  });

  it('lista cada erro com imagem e nome correto', () => {
    render(
      <ResultSummary
        correct={8}
        total={10}
        mistakes={[
          { id: 'md', imageSrc: '/flags/md.svg', label: 'Moldávia' },
          { id: 'td', imageSrc: '/flags/td.svg', label: 'Chade' },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByText('Moldávia')).toBeInTheDocument();
    expect(items[0].querySelector('img')).toHaveAttribute('src', '/flags/md.svg');
  });

  it('avisa quando não houve erros e mostra as ações', () => {
    render(
      <ResultSummary
        correct={10}
        total={10}
        mistakes={[]}
        actions={<button>Jogar novamente</button>}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Perfeito!' })).toBeInTheDocument();
    expect(screen.getByText('Você não errou nenhuma!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jogar novamente' })).toBeInTheDocument();
  });

  it('aceita título, detalhes e aviso próprios', () => {
    render(
      <ResultSummary
        correct={0}
        total={10}
        mistakes={[]}
        headline="Você perdeu"
        details={<p>0 a 980</p>}
        emptyMessage="Nada para revisar"
      />,
    );
    expect(screen.getByRole('heading', { name: 'Você perdeu' })).toBeInTheDocument();
    expect(screen.getByText('0 a 980')).toBeInTheDocument();
    expect(screen.getByText('Nada para revisar')).toBeInTheDocument();
    expect(screen.queryByText('Você não errou nenhuma!')).toBeNull();
  });

  it('escolhe a manchete pela proporção de acertos', () => {
    expect(resultHeadline(10, 10)).toBe('Perfeito!');
    expect(resultHeadline(7, 10)).toBe('Muito bem!');
    expect(resultHeadline(4, 10)).toBe('Bom treino!');
    expect(resultHeadline(1, 10)).toBe('Continue praticando!');
  });
});
