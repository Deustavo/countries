import { render } from '@testing-library/react';
import { CodeStrip } from './CodeStrip';

function renderStrip(text: string) {
  const { container } = render(<CodeStrip text={text} className="mt-2" />);
  return container.firstElementChild as HTMLElement;
}

describe('CodeStrip', () => {
  it('fica fora da leitura e aceita classes', () => {
    const strip = renderStrip('Bandeiras');
    expect(strip).toHaveAttribute('aria-hidden', 'true');
    expect(strip).toHaveClass('mt-2');
  });

  it('usa maiúsculas, sem acentos, e troca cada espaço por "<"', () => {
    const strip = renderStrip('P São Tomé  Configuração 4 de 10');
    expect(strip.textContent).toMatch(/^P<SAO<TOME<<CONFIGURACAO<4<DE<10<+$/);
  });

  it('completa até passar da borda e corta a sobra', () => {
    const strip = renderStrip('Brasil');
    expect(strip.textContent).toHaveLength(160);
    expect(strip).toHaveClass('overflow-hidden', 'whitespace-nowrap');
  });
});
