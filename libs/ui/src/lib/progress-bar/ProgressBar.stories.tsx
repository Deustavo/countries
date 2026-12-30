import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressBar } from './ProgressBar';

const meta: Meta<typeof ProgressBar> = {
  title: 'Componentes/ProgressBar',
  component: ProgressBar,
  args: { max: 10, label: 'Progresso da rodada' },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
  argTypes: { value: { control: { type: 'range', min: 0, max: 10, step: 1 } } },
};
export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Vazia: Story = { args: { value: 0 } };
export const EmAndamento: Story = { args: { value: 4 } };
export const Completa: Story = { args: { value: 10 } };
