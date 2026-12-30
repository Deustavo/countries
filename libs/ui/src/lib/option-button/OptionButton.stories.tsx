import type { Meta, StoryObj } from '@storybook/react-vite';
import { OptionButton } from './OptionButton';

const meta: Meta<typeof OptionButton> = {
  title: 'Componentes/OptionButton',
  component: OptionButton,
  args: { label: 'Brasil', shortcut: 1 },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  argTypes: {
    state: {
      control: 'select',
      options: ['idle', 'selected-correct', 'selected-wrong', 'reveal-correct', 'disabled'],
    },
  },
};
export default meta;
type Story = StoryObj<typeof OptionButton>;

export const Idle: Story = { args: { state: 'idle' } };
export const SelectedCorrect: Story = { args: { state: 'selected-correct' } };
export const SelectedWrong: Story = {
  args: { state: 'selected-wrong', label: 'Portugal', shortcut: 2 },
};
export const RevealCorrect: Story = { args: { state: 'reveal-correct' } };
export const Disabled: Story = { args: { state: 'disabled', label: 'Argentina', shortcut: 3 } };
/** Sem número não há canhoto nem picote. */
export const SemAtalho: Story = { args: { state: 'idle', shortcut: undefined } };
export const SemAtalhoEscolhida: Story = {
  args: { state: 'selected-correct', shortcut: undefined },
};

/** Nome longo em tela estreita: a altura é a mesma antes e depois de responder. */
export const NomeLongo: Story = {
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
  render: () => (
    <div className="grid gap-3">
      <OptionButton label="Ilhas Geórgia do Sul e Sandwich do Sul" shortcut={1} />
      <OptionButton
        label="Ilhas Geórgia do Sul e Sandwich do Sul"
        shortcut={1}
        state="selected-wrong"
      />
    </div>
  ),
};

/** Situação típica após um erro: escolhida em vermelho, correta animada, demais apagadas. */
export const GrupoAposErro: Story = {
  render: () => (
    <div className="grid gap-3">
      <OptionButton label="Chade" shortcut={1} state="disabled" />
      <OptionButton label="Romênia" shortcut={2} state="selected-wrong" />
      <OptionButton label="Andorra" shortcut={3} state="disabled" />
      <OptionButton label="Moldávia" shortcut={4} state="reveal-correct" />
    </div>
  ),
};
