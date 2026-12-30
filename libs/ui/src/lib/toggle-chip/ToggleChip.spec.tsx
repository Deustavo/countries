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

  it('fica levantado desmarcado, afundado marcado e sem base desabilitado', () => {
    const chip = () => screen.getByRole('checkbox').closest('label');
    const raised = 'available:shadow-[0_4px_0_var(--key-edge)]';
    const { rerender } = render(<ToggleChip label="Europa" checked={false} />);
    expect(chip()).toHaveClass('rounded-key', raised);
    expect(chip()).not.toHaveClass('translate-y-1');

    rerender(<ToggleChip label="Europa" checked />);
    expect(chip()).toHaveClass('rounded-key', 'translate-y-1', 'bg-brand-strong');
    expect(chip()).not.toHaveClass(raised);

    rerender(<ToggleChip label="Europa" checked={false} disabled />);
    expect(chip()).toHaveClass('rounded-key', 'opacity-50');
    expect(chip()).not.toHaveClass(raised);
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
