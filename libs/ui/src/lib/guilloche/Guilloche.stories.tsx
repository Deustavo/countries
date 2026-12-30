import type { Meta, StoryObj } from '@storybook/react-vite';
import { Guilloche } from './Guilloche';

const meta: Meta<typeof Guilloche> = {
  title: 'Componentes/Guilloche',
  component: Guilloche,
};
export default meta;
type Story = StoryObj<typeof Guilloche>;

export const Brasao: Story = {
  args: { variant: 'crest', className: 'size-48' },
  parameters: { surface: 'cover' },
};
export const Pagina: Story = {
  args: { variant: 'page', className: 'h-120 w-full' },
  parameters: { layout: 'fullscreen' },
};
