import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Switch, type SwitchProps } from './Switch';

function Controlled(args: SwitchProps) {
  const [checked, setChecked] = useState(args.checked);
  return <Switch {...args} checked={checked} onChange={setChecked} />;
}

const meta: Meta<typeof Switch> = {
  title: 'Componentes/Switch',
  component: Switch,
  args: { label: 'Só países soberanos', checked: false },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof Switch>;

export const Desligado: Story = {};
export const Ligado: Story = { args: { checked: true } };
export const ComDescricao: Story = {
  args: { description: 'Deixa de fora territórios como Groenlândia e Aruba' },
};
export const DesligadoNaCapa: Story = { ...ComDescricao, parameters: { surface: 'cover' } };
export const LigadoNaCapa: Story = { ...Ligado, parameters: { surface: 'cover' } };
