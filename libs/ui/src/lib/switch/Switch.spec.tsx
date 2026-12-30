import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from './Switch';

describe('Switch', () => {
  it('é um switch com o rótulo como nome acessível e o estado em aria-checked', () => {
    const { rerender } = render(<Switch label="Só países soberanos" checked={false} />);
    const control = screen.getByRole('switch', { name: 'Só países soberanos' });
    expect(control).toHaveAttribute('aria-checked', 'false');
    rerender(<Switch label="Só países soberanos" checked />);
    expect(control).toHaveAttribute('aria-checked', 'true');
  });

  it('liga a descrição por aria-describedby', () => {
    render(
      <Switch
        label="Só países soberanos"
        checked={false}
        description="Deixa de fora os territórios"
      />,
    );
    expect(screen.getByRole('switch')).toHaveAccessibleDescription('Deixa de fora os territórios');
  });

  it('sem descrição não tem aria-describedby', () => {
    render(<Switch label="Som" checked={false} />);
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-describedby');
  });

  it('chama onChange com o valor invertido, pelo clique, pelo rótulo e pelo teclado', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch label="Som" checked={false} onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.click(screen.getByText('Som'));
    expect(onChange).toHaveBeenCalledTimes(2);
    screen.getByRole('switch').focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});
