import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ToggleChip, type ToggleChipProps } from './ToggleChip';

function Controlled(args: ToggleChipProps) {
  const [checked, setChecked] = useState(args.checked);
  return <ToggleChip {...args} checked={checked} onChange={setChecked} />;
}

const meta: Meta<typeof ToggleChip> = {
  title: 'Componentes/ToggleChip',
  component: ToggleChip,
  args: { label: 'Europa', checked: false },
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof ToggleChip>;

export const Desmarcado: Story = {};
export const Marcado: Story = { args: { checked: true } };
export const ComContagem: Story = { args: { checked: true, count: 56 } };
export const Desabilitado: Story = { args: { label: 'Antártida', count: 0, disabled: true } };
