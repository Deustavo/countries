import { render } from '@testing-library/react';
import { MapIcon } from './MapIcon';

describe('MapIcon', () => {
  it('é decorativo e aceita classes extras', () => {
    const { container } = render(<MapIcon className="text-muted" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-6', 'text-muted');
  });
});
