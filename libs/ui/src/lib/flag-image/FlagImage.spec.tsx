import { render, screen } from '@testing-library/react';
import { FlagImage } from './FlagImage';

describe('FlagImage', () => {
  it('renderiza a imagem com o texto alternativo informado', () => {
    render(<FlagImage src="/flags/br.svg" alt="Bandeira a identificar" />);
    const img = screen.getByRole('img', { name: 'Bandeira a identificar' });
    expect(img).toHaveAttribute('src', '/flags/br.svg');
  });

  it('mantém a proporção 4:3', () => {
    render(<FlagImage src="/flags/br.svg" alt="Bandeira a identificar" />);
    expect(screen.getByRole('img').parentElement?.className).toContain('aspect-[4/3]');
  });

  it('mantém o fundo branco, para bandeiras com transparência', () => {
    render(<FlagImage src="/flags/np.svg" alt="Bandeira a identificar" />);
    expect(screen.getByRole('img').parentElement).toHaveClass('bg-white');
  });

  it('arredonda os cantos com uma máscara, sem cortar a imagem', () => {
    render(<FlagImage src="/flags/gi.svg" alt="Bandeira a identificar" />);
    const frame = screen.getByRole('img').parentElement;
    expect(frame).toHaveClass('after:rounded-md', 'after:ring-white');
    expect(frame).not.toHaveClass('rounded-md');
  });
});
