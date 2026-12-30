import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TextField, type TextFieldProps } from './TextField';

function Controlled(args: TextFieldProps) {
  const [value, setValue] = useState(args.value);
  return <TextField {...args} value={value} onChange={setValue} />;
}

const meta: Meta<typeof TextField> = {
  title: 'Componentes/TextField',
  component: TextField,
  args: { label: 'Nome do país', value: '' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  render: (args) => <Controlled {...args} />,
};
export default meta;
type Story = StoryObj<typeof TextField>;

export const Vazio: Story = {};
export const Preenchido: Story = { args: { value: 'Japão' } };
export const SomenteLeitura: Story = { args: { value: 'Japão', readOnly: true } };
export const Certo: Story = { args: { value: 'Japão', status: 'success', readOnly: true } };
export const Errado: Story = { args: { value: 'China', status: 'error', readOnly: true } };
export const ErradoSemTremer: Story = {
  args: { value: '', status: 'error', shakeOnError: false, readOnly: true },
};
export const ComApoio: Story = { args: { hint: 'Você tem 3 tentativas' } };
export const ErradoComApoio: Story = {
  args: { value: 'China', status: 'error', hint: 'Nome errado. Restam 2 tentativas' },
};
export const PreenchidoNaCapa: Story = { ...Preenchido, parameters: { surface: 'cover' } };
export const CertoNaCapa: Story = { ...Certo, parameters: { surface: 'cover' } };
export const ErradoNaCapa: Story = { ...Errado, parameters: { surface: 'cover' } };
export const ErradoComApoioNaCapa: Story = { ...ErradoComApoio, parameters: { surface: 'cover' } };
