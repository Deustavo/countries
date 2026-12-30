import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Componentes/Button',
  component: Button,
  args: { children: 'Continuar' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'success', 'danger'] },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: 'primary', children: 'Jogar' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Voltar' } };
export const Success: Story = { args: { variant: 'success' } };
export const Danger: Story = { args: { variant: 'danger' } };
export const FullWidth: Story = {
  args: { fullWidth: true },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
};
