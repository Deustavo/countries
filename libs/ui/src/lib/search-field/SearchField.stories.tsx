import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SearchField, type SearchFieldProps } from './SearchField';

function Controlled(args: SearchFieldProps) {
  const [value, setValue] = useState(args.value);
  return <SearchField {...args} value={value} onChange={setValue} />;
}

const meta: Meta<typeof SearchField> = {
  title: 'Componentes/SearchField',
  component: SearchField,
  args: { label: 'Buscar bandeira', value: '', placeholder: 'Ex.: Brasil' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof SearchField>;

export const Vazio: Story = {};
export const Preenchido: Story = { args: { value: 'ilhas' } };
export const VazioNaCapa: Story = { parameters: { surface: 'cover' } };
export const PreenchidoNaCapa: Story = { ...Preenchido, parameters: { surface: 'cover' } };
