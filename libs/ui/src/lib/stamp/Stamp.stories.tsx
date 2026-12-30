import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stamp } from './Stamp';

const meta: Meta<typeof Stamp> = {
  title: 'Componentes/Stamp',
  component: Stamp,
  decorators: [(Story) => <div className="p-10">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof Stamp>;

export const Sucesso: Story = {
  args: { tone: 'success', title: 'Visto concedido', detail: 'África do Sul' },
};
export const Erro: Story = {
  args: { tone: 'danger', title: 'Visto negado', detail: 'África do Sul' },
};
export const SemDetalhe: Story = { args: { tone: 'success', title: 'Visto concedido' } };
/** O maior nome do catálogo quebra em linhas, sem alargar o carimbo. */
export const NomeLongo: Story = {
  args: {
    tone: 'success',
    title: 'Visto concedido',
    detail: 'Ilhas Geórgia do Sul e Sandwich do Sul',
  },
};
