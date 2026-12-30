import type { Meta, StoryObj } from '@storybook/react-vite';
import { buttonClasses } from '../button/Button';
import { Guilloche } from '../guilloche/Guilloche';
import { MapIcon } from '../icons/MapIcon';
import { GameCard } from './GameCard';

const meta: Meta<typeof GameCard> = {
  title: 'Componentes/GameCard',
  component: GameCard,
  parameters: { surface: 'cover' },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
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

const flags = (
  <div className="grid w-16 grid-cols-2 gap-1">
    {['br', 'jp', 'ke', 'gb-sct'].map((code) => (
      <img key={code} src={`/flags/${code}.svg`} alt="" className="w-full bg-white" />
    ))}
  </div>
);

const crest = (
  <div className="relative grid size-24 place-items-center">
    <Guilloche variant="crest" className="absolute inset-0 size-full" />
    <div className="relative">{flags}</div>
  </div>
);

export const ComBrasao: Story = { args: { illustration: crest } };
export const ComIlustracao: Story = { args: { illustration: flags } };
export const SemIlustracao: Story = {};
export const SemDescricao: Story = {
  args: {
    description: undefined,
    illustration: (
      <div className="relative grid size-[calc(100cqw-7.5rem)] place-items-center">
        <Guilloche variant="crest" className="absolute inset-0 size-full" />
        <div className="relative">{flags}</div>
      </div>
    ),
  },
};
export const Inativo: Story = {
  args: {
    title: 'Outro jogo',
    description: 'Um jogo que ainda não existe.',
    illustration: <MapIcon className="size-12" />,
    action: <p className="text-center font-bold">Em breve</p>,
    inactive: true,
  },
};
export const Estreito: Story = {
  args: { illustration: crest },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
};
export const EmGrade: Story = {
  args: { illustration: crest },
  render: (args) => (
    <ul className="grid grid-cols-2 gap-4">
      <li className="flex">
        <GameCard {...args} />
      </li>
      <li className="flex">
        <GameCard {...args} title="Outro jogo" />
      </li>
    </ul>
  ),
};
