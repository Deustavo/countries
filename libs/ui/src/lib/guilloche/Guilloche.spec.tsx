import { render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Guilloche } from './Guilloche';

describe('Guilloche', () => {
  it.each(['crest', 'page'] as const)('é decorativa e não captura cliques (%s)', (variant) => {
    const { container } = render(<Guilloche variant={variant} className="size-48" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('pointer-events-none', 'size-48');
    expect(svg?.querySelectorAll('path')).toHaveLength(9);
  });

  it.each(['crest', 'page'] as const)('tem menos de 15 KB (%s)', (variant) => {
    const markup = renderToStaticMarkup(<Guilloche variant={variant} />);
    expect(markup.length).toBeLessThan(15_000);
  });

  it('repete a rosácea da própria instância, mesmo com várias na página', () => {
    const { container } = render(
      <>
        <Guilloche variant="page" />
        <Guilloche variant="page" />
      </>,
    );
    const ids = [...container.querySelectorAll('svg')].map((svg) => {
      const id = svg.querySelector('defs > g')?.id;
      const targets = [...svg.querySelectorAll('use')].map((use) => use.getAttribute('href'));
      expect(targets).toEqual([`#${id}`, `#${id}`]);
      return id;
    });
    expect(new Set(ids).size).toBe(2);
  });

  it('limita a opacidade das linhas do papel', () => {
    const { container } = render(<Guilloche variant="page" />);
    const opacity = container.querySelector('use')?.parentElement?.getAttribute('opacity');
    expect(Number(opacity)).toBeGreaterThan(0);
    expect(Number(opacity)).toBeLessThanOrEqual(0.33);
  });
});
