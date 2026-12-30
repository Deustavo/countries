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
      <div className="flex min-h-64 flex-col justify-end md:mx-auto md:max-w-md">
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
/** A faixa ocupa a largura toda também no desktop. */
export const Faixa: Story = {
  args: {
    band: true,
    variant: 'success',
    title: 'Mandou bem!',
    message: 'Você encontrou: Moldávia.',
    className: 'fixed inset-x-0 bottom-0',
  },
};
/** Faixa fixa no rodapé, com o nome mais longo do catálogo. */
export const NoCelular: Story = {
  args: {
    variant: 'error',
    title: 'Não foi dessa vez',
    message: 'Resposta correta: Ilhas Geórgia do Sul e Sandwich do Sul',
    className: 'max-md:fixed max-md:inset-x-0 max-md:bottom-0',
  },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
