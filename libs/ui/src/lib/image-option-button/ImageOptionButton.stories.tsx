import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ImageOptionButton } from './ImageOptionButton';

const meta: Meta<typeof ImageOptionButton> = {
  title: 'Componentes/ImageOptionButton',
  component: ImageOptionButton,
  args: { label: 'Bandeira 1', imageSrc: '/flags/br.svg', shortcut: 1 },
  decorators: [(Story) => <div className="w-48">{Story()}</div>],
  argTypes: {
    state: {
      control: 'select',
      options: ['idle', 'selected-correct', 'selected-wrong', 'reveal-correct', 'disabled'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof ImageOptionButton>;

export const Idle: Story = { args: { state: 'idle' } };
export const SelectedCorrect: Story = { args: { state: 'selected-correct' } };
export const SelectedWrong: Story = { args: { state: 'selected-wrong' } };
export const RevealCorrect: Story = { args: { state: 'reveal-correct' } };
export const Disabled: Story = { args: { state: 'disabled' } };
/** Sem número não há canhoto nem picote: o resultado fica no próprio bilhete. */
export const SemAtalho: Story = { args: { state: 'idle', shortcut: undefined } };
export const SemAtalhoEscolhida: Story = {
  args: { state: 'selected-correct', shortcut: undefined },
};

/** A sigla não muda o tamanho do botão e continua legível na opção esmaecida. */
export const ComSigla: Story = {
  decorators: [(Story) => <div className="-mx-6 w-68">{Story()}</div>],
  render: () => (
    <div className="grid grid-cols-2 gap-2">
      <ImageOptionButton
        label="Bandeira 1, da Europa"
        imageSrc="/flags/ro.svg"
        imageTag={{ text: 'EU', tooltip: 'Continente: Europa' }}
        shortcut={1}
      />
      <ImageOptionButton label="Bandeira 2" imageSrc="/flags/br.svg" shortcut={2} />
      <ImageOptionButton
        label="Bandeira 3, da África"
        imageSrc="/flags/td.svg"
        imageTag={{ text: 'AF', tooltip: 'Continente: África' }}
        shortcut={3}
        state="disabled"
      />
      <ImageOptionButton
        label="Bandeira 4"
        imageSrc="/flags/jp.svg"
        shortcut={4}
        state="disabled"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const sizes = within(canvasElement)
      .getAllByRole('button')
      .map((b) => `${b.offsetWidth}×${b.offsetHeight}`);
    await expect(new Set(sizes).size).toBe(1);
  },
};

/** Após um erro, em tela estreita: os 4 botões continuam do mesmo tamanho. */
export const GrupoAposErro: Story = {
  decorators: [(Story) => <div className="-mx-6 w-68">{Story()}</div>],
  render: () => (
    <div className="grid grid-cols-2 gap-2">
      <ImageOptionButton
        label="Chade"
        imageSrc="/flags/td.svg"
        shortcut={1}
        state="selected-wrong"
      />
      <ImageOptionButton label="Nepal" imageSrc="/flags/np.svg" shortcut={2} state="disabled" />
      <ImageOptionButton
        label="Romênia"
        imageSrc="/flags/ro.svg"
        shortcut={3}
        state="reveal-correct"
      />
      <ImageOptionButton label="Andorra" imageSrc="/flags/ad.svg" shortcut={4} state="disabled" />
    </div>
  ),
};
