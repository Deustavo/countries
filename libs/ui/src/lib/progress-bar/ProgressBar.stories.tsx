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

/** Um acerto, um erro, o item atual e sete pendentes. */
export const Marcas: Story = { args: { value: 2, results: [true, false] } };

/** Tudo feito, em 320 px, ao lado do espaço do botão de fechar e do contador. */
export const MarcasFim: Story = {
  args: {
    value: 10,
    results: [true, false, true, true, true, false, true, true, false, true],
  },
  decorators: [
    (Story) => (
      <div className="flex w-70 items-center gap-2">
        <span className="size-10 shrink-0" />
        {Story()}
        <span className="shrink-0 font-bold">10 de 10</span>
      </div>
    ),
  ],
};

export const Barra: Story = { args: { value: 4, max: 20 } };
export const BarraVazia: Story = { args: { value: 0 } };
export const BarraCompleta: Story = { args: { value: 10 } };
