import { render } from '@testing-library/react';
import { CloseIcon } from './CloseIcon';

describe('CloseIcon', () => {
  it('é decorativo e aceita classes extras', () => {
    const { container } = render(<CloseIcon className="text-muted" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-6', 'text-muted');
  });
});
