import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/Button';
import { ResultSummary } from './ResultSummary';

const meta: Meta<typeof ResultSummary> = {
  title: 'Componentes/ResultSummary',
  component: ResultSummary,
  decorators: [(Story) => <div className="flex w-[28rem] justify-center">{Story()}</div>],
  args: {
    total: 10,
    actions: <Button fullWidth>Jogar novamente</Button>,
  },
};
export default meta;
type Story = StoryObj<typeof ResultSummary>;

export const ComErros: Story = {
  args: {
    correct: 7,
    mistakes: [
      { id: 'md', imageSrc: '/flags/md.svg', label: 'Moldávia' },
      { id: 'td', imageSrc: '/flags/td.svg', label: 'Chade' },
      { id: 'gb-wls', imageSrc: '/flags/gb-wls.svg', label: 'País de Gales' },
    ],
  },
};
export const Perfeito: Story = { args: { correct: 10, mistakes: [] } };
export const MuitosErros: Story = {
  args: {
    correct: 2,
    mistakes: ['ki', 'tv', 'nr', 'pw', 'fm', 'mh', 'ws', 'to'].map((code) => ({
      id: code,
      imageSrc: `/flags/${code}.svg`,
      label: code.toUpperCase(),
    })),
  },
};
