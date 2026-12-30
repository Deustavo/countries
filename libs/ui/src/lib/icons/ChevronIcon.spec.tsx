import { render } from '@testing-library/react';
import { ChevronIcon } from './ChevronIcon';

describe('ChevronIcon', () => {
  it('é decorativo e aceita classes extras', () => {
    const { container } = render(<ChevronIcon className="text-muted" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-6', 'text-muted');
  });
});
