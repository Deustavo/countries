import { render } from '@testing-library/react';
import { GearIcon } from './GearIcon';

describe('GearIcon', () => {
  it('é decorativo e aceita classes extras', () => {
    const { container } = render(<GearIcon className="text-muted" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-6', 'text-muted');
  });
});
