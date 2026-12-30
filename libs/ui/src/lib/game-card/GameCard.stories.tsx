import type { Meta, StoryObj } from '@storybook/react-vite';
import { buttonClasses } from '../button/Button';
import { GameCard } from './GameCard';

const meta: Meta<typeof GameCard> = {
  title: 'Componentes/GameCard',
  component: GameCard,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: {
    title: 'Bandeiras',
    description: 'Veja a bandeira e escolha o país certo. Rodadas de 10 perguntas.',
    action: (
      <a href="#jogar" className={buttonClasses({ fullWidth: true })}>
        Jogar
      </a>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof GameCard>;

export const ComIlustracao: Story = {
  args: {
    illustration: (
      <div className="flex gap-2">
        <img src="/flags/br.svg" alt="" className="h-12 rounded-md border border-line" />
        <img src="/flags/jp.svg" alt="" className="h-12 rounded-md border border-line" />
        <img src="/flags/ke.svg" alt="" className="h-12 rounded-md border border-line" />
      </div>
    ),
  },
};
export const SemIlustracao: Story = {};
