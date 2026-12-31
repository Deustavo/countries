import type { Meta, StoryObj } from '@storybook/react-vite';
import { Countdown } from './Countdown';

const meta: Meta<typeof Countdown> = {
  title: 'Componentes/Countdown',
  component: Countdown,
  argTypes: { seconds: { control: { type: 'range', min: 0, max: 120, step: 1 } } },
};
export default meta;
type Story = StoryObj<typeof Countdown>;

export const Normal: Story = { args: { seconds: 95 } };
/** Nos últimos segundos, fundo cheio. */
export const NoFim: Story = { args: { seconds: 8 } };
export const Esgotado: Story = { args: { seconds: 0 } };
