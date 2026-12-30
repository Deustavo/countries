import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SelectableTile, type SelectableTileProps } from './SelectableTile';

function Controlled(args: SelectableTileProps) {
  const [checked, setChecked] = useState(args.checked);
  return <SelectableTile {...args} checked={checked} onChange={setChecked} />;
}

const meta: Meta<typeof SelectableTile> = {
  title: 'Componentes/SelectableTile',
  component: SelectableTile,
  args: { label: 'Brasil', imageSrc: '/flags/br.svg', checked: true },
  decorators: [(Story) => <div className="w-36">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof SelectableTile>;

export const Marcado: Story = {};
export const Desmarcado: Story = { args: { checked: false } };
export const MarcadoNaCapa: Story = { parameters: { surface: 'cover' } };
export const DesmarcadoNaCapa: Story = { ...Desmarcado, parameters: { surface: 'cover' } };
