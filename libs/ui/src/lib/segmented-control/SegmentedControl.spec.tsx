import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

const options: SegmentedOption[] = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: 'all', label: 'Todas' },
];

function Controlled({
  onChange,
  items = options,
}: {
  onChange?: (v: string) => void;
  items?: SegmentedOption[];
}) {
  const [value, setValue] = useState('10');
  return (
    <SegmentedControl
      legend="Tamanho da rodada"
      options={items}
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
    />
  );
}

describe('SegmentedControl', () => {
  it('é um grupo rotulado de rádios, com a opção atual marcada', () => {
    render(<Controlled />);
    expect(screen.getByRole('group', { name: 'Tamanho da rodada' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.getByRole('radio', { name: '10' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Todas' })).not.toBeChecked();
  });

  it('só a opção marcada fica afundada, e a desabilitada não tem base', () => {
    const items = options.map((o) => (o.value === '20' ? { ...o, disabled: true } : o));
    render(<Controlled items={items} />);
    const key = (name: string) => screen.getByRole('radio', { name }).closest('label');
    const raised = 'available:shadow-[0_4px_0_var(--key-edge)]';
    expect(key('10')).toHaveClass('translate-y-1', 'bg-brand-strong');
    expect(key('10')).not.toHaveClass(raised);
    expect(key('5')).toHaveClass(raised);
    expect(key('5')).not.toHaveClass('translate-y-1');
    expect(key('20')).toHaveClass('opacity-50');
    expect(key('20')).not.toHaveClass(raised);
  });

  it('clicar numa opção chama onChange com o valor', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await userEvent.click(screen.getByText('Todas'));
    expect(onChange).toHaveBeenLastCalledWith('all');
    expect(screen.getByRole('radio', { name: 'Todas' })).toBeChecked();
  });

  it('as setas trocam a opção', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Controlled onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole('radio', { name: '10' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('20');
  });

  it('opção desabilitada não pode ser escolhida', async () => {
    const onChange = vi.fn();
    const items = options.map((o) => (o.value === '20' ? { ...o, disabled: true } : o));
    render(<Controlled onChange={onChange} items={items} />);
    expect(screen.getByRole('radio', { name: '20' })).toBeDisabled();
    await userEvent.click(screen.getByText('20'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
