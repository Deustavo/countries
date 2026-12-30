import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SelectableTile } from './SelectableTile';

describe('SelectableTile', () => {
  it('é um checkbox com o rótulo como nome acessível e imagem decorativa', () => {
    const { container } = render(
      <SelectableTile label="Brasil" imageSrc="/flags/br.svg" checked />,
    );
    expect(screen.getByRole('checkbox', { name: 'Brasil' })).toBeChecked();
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('desmarcado reflete o estado e esmaece a imagem', () => {
    const { container } = render(
      <SelectableTile label="Brasil" imageSrc="/flags/br.svg" checked={false} />,
    );
    expect(screen.getByRole('checkbox', { name: 'Brasil' })).not.toBeChecked();
    expect(container.querySelector('img')!.className).toContain('grayscale');
  });

  it('chama onChange com o novo estado, pelo clique e pelo Espaço', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<SelectableTile label="Brasil" imageSrc="/flags/br.svg" checked onChange={onChange} />);
    await user.click(screen.getByText('Brasil'));
    expect(onChange).toHaveBeenLastCalledWith(false);
    screen.getByRole('checkbox').focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});
