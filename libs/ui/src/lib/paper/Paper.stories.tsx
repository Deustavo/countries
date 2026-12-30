import type { Meta, StoryObj } from '@storybook/react-vite';
import { Paper } from './Paper';

const meta: Meta<typeof Paper> = {
  title: 'Componentes/Paper',
  component: Paper,
  parameters: { surface: 'none', layout: 'fullscreen' },
  decorators: [(Story) => <div className="p-2 md:p-7">{Story()}</div>],
};
export default meta;
type Story = StoryObj<typeof Paper>;

export const Simples: Story = {
  args: {
    className: 'mx-auto min-h-120 max-w-3xl p-6 md:p-10',
    children: (
      <>
        <h2 className="text-3xl font-bold">Página simples</h2>
        <p className="mt-2 text-muted">As cores são as do papel nos dois temas.</p>
      </>
    ),
  },
};

export const Dupla: Story = {
  args: {
    spread: true,
    className: 'mx-auto grid min-h-120 max-w-6xl gap-6 p-6 md:grid-cols-2 md:gap-30 md:p-10',
    children: (
      <>
        <h2 className="text-3xl font-bold">Página esquerda</h2>
        <p>A dobra aparece em telas a partir de 768 px. Abaixo disso, a página é única.</p>
      </>
    ),
  },
};
