import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeToggle } from './ThemeToggle';

const meta: Meta<typeof ThemeToggle> = {
  title: 'Componentes/ThemeToggle',
  component: ThemeToggle,
  // Fica no cabeçalho da página inicial, sobre a capa.
  parameters: { surface: 'cover' },
};
export default meta;
type Story = StoryObj<typeof ThemeToggle>;

export const Ligado: Story = { args: { dark: true } };
export const Desligado: Story = { args: { dark: false } };
