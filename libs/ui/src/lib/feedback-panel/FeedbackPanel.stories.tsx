import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FeedbackPanel } from './FeedbackPanel';

const meta: Meta<typeof FeedbackPanel> = {
  title: 'Componentes/FeedbackPanel',
  component: FeedbackPanel,
  args: { onContinue: fn(), autoFocus: false },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="flex min-h-64 flex-col justify-end bg-surface">
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof FeedbackPanel>;

export const Sucesso: Story = { args: { variant: 'success', title: 'Mandou bem!' } };
export const Erro: Story = {
  args: { variant: 'error', title: 'Não foi dessa vez', message: 'Resposta correta: Moldávia' },
};
export const RotuloPersonalizado: Story = {
  args: { variant: 'success', title: 'Mandou bem!', continueLabel: 'Ver resultado' },
};
