import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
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
export const ComSigla: Story = {
  args: {
    src: '/flags/ro.svg',
    alt: 'Bandeira a identificar, da Europa',
    imageTag: { text: 'EU', tooltip: 'Continente: Europa' },
  },
};
export const ComSiglaMedia: Story = {
  args: {
    src: '/flags/ro.svg',
    alt: 'Bandeira a identificar, da Europa',
    imageTag: { text: 'EU', tooltip: 'Continente: Europa' },
    size: 'md',
  },
};
export const ComSiglaPequena: Story = {
  args: {
    src: '/flags/ro.svg',
    alt: 'Bandeira a identificar, da Europa',
    imageTag: { text: 'EU', tooltip: 'Continente: Europa' },
    size: 'sm',
  },
};
/** A dica aparece ao passar o mouse, tocar ou focar a sigla. */
export const ComDicaDaSigla: Story = {
  args: { ...ComSigla.args },
  play: async ({ canvasElement }) => {
    const tooltip = within(canvasElement).getByText('Continente: Europa');
    await expect(tooltip).not.toBeVisible();
    await userEvent.tab();
    await expect(tooltip).toBeVisible();
  },
};
/** Branco sobre vermelho no SVG: os cantos não podem mostrar um fio rosado. */
export const CantosComCamadas: Story = { args: { src: '/flags/gi.svg' } };
