import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl';

function Controlled(args: SegmentedControlProps) {
  const [value, setValue] = useState(args.value);
  return <SegmentedControl {...args} value={value} onChange={setValue} />;
}

const meta: Meta<typeof SegmentedControl> = {
  title: 'Componentes/SegmentedControl',
  component: SegmentedControl,
  args: {
    legend: 'Tamanho da rodada',
    value: '10',
    options: [
      { value: '5', label: '5' },
      { value: '10', label: '10' },
      { value: '20', label: '20' },
      { value: 'all', label: 'Todas' },
    ],
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const Padrao: Story = {};
export const ComOpcaoDesabilitada: Story = {
  args: {
    options: [
      { value: '5', label: '5' },
      { value: '10', label: '10' },
      { value: '20', label: '20', disabled: true },
      { value: 'all', label: 'Todas' },
    ],
  },
};
export const NaCapa: Story = { parameters: { surface: 'cover' } };
