import type { Meta, StoryObj } from '@storybook/react-vite';
import { FlagImage } from './FlagImage';

const meta: Meta<typeof FlagImage> = {
  title: 'Componentes/FlagImage',
  component: FlagImage,
  args: { src: '/flags/br.svg', alt: 'Bandeira a identificar' },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof FlagImage>;

export const Grande: Story = { args: { size: 'lg' } };
export const Media: Story = { args: { size: 'md', src: '/flags/gb-sct.svg' } };
export const Pequena: Story = { args: { size: 'sm', src: '/flags/np.svg', alt: 'Nepal' } };
export const ComTransparencia: Story = { args: { src: '/flags/np.svg' } };
/** Branco sobre vermelho no SVG: os cantos não podem mostrar um fio rosado. */
export const CantosComCamadas: Story = { args: { src: '/flags/gi.svg' } };
