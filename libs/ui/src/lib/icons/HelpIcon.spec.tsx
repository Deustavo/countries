import { render } from '@testing-library/react';
import { HelpIcon } from './HelpIcon';

describe('HelpIcon', () => {
  it('é decorativo e aceita classes extras', () => {
    const { container } = render(<HelpIcon className="text-muted" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-6', 'text-muted');
  });
});
