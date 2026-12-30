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
export const SemAtalho: Story = { args: { state: 'idle', shortcut: undefined } };

/** Situação típica após um erro: escolhida em vermelho, correta animada, demais desabilitadas. */
export const GrupoAposErro: Story = {
  render: () => (
    <div className="grid w-[36rem] grid-cols-2 gap-3">
      <OptionButton label="Chade" shortcut={1} state="disabled" />
      <OptionButton label="Romênia" shortcut={2} state="selected-wrong" />
      <OptionButton label="Andorra" shortcut={3} state="disabled" />
      <OptionButton label="Moldávia" shortcut={4} state="reveal-correct" />
    </div>
  ),
};
