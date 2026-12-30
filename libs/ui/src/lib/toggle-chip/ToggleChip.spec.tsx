import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToggleChip } from './ToggleChip';

describe('ToggleChip', () => {
  it('é um checkbox com o rótulo como nome acessível', () => {
    render(<ToggleChip label="Europa" checked={false} />);
    const box = screen.getByRole('checkbox', { name: 'Europa' });
    expect(box).not.toBeChecked();
  });

  it('reflete o estado marcado', () => {
    render(<ToggleChip label="Europa" checked />);
    expect(screen.getByRole('checkbox', { name: 'Europa' })).toBeChecked();
  });

  it('inclui a contagem no nome acessível', () => {
    render(<ToggleChip label="Europa" checked count={56} />);
    expect(screen.getByRole('checkbox')).toHaveAccessibleName(/^Europa\s*\(56\)$/);
  });

  it('chama onChange com o novo estado, pelo clique e pelo Espaço', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<ToggleChip label="Europa" checked={false} onChange={onChange} />);
    await user.click(screen.getByText('Europa'));
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<ToggleChip label="Europa" checked onChange={onChange} />);
    screen.getByRole('checkbox').focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('desabilitado não chama onChange', async () => {
    const onChange = vi.fn();
    render(<ToggleChip label="Antártida" checked={false} disabled onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Antártida' });
    expect(box).toBeDisabled();
    await userEvent.click(screen.getByText('Antártida'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
