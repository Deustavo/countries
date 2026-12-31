import type { Meta, StoryObj } from '@storybook/react-vite';
import { OpponentProgress } from './OpponentProgress';

const meta: Meta<typeof OpponentProgress> = {
  title: 'Componentes/OpponentProgress',
  component: OpponentProgress,
  args: { position: 5, total: 10 },
  decorators: [(Story) => <div className="w-44">{Story()}</div>],
  argTypes: { position: { control: { type: 'range', min: 1, max: 10, step: 1 } } },
};
export default meta;
type Story = StoryObj<typeof OpponentProgress>;

export const Jogando: Story = {};
export const Terminou: Story = { args: { status: 'done' } };
export const SemConexao: Story = { args: { status: 'offline' } };
