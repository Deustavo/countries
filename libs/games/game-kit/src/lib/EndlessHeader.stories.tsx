import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { EndlessHeader } from './EndlessHeader';
import { GameSheet } from './GameSheet';

const meta: Meta<typeof EndlessHeader> = {
  title: 'Jogos/Comum/EndlessHeader',
  component: EndlessHeader,
  parameters: { layout: 'fullscreen', surface: 'none' },
  render: (args) => (
    <GameSheet spread>
      <EndlessHeader {...args} />
    </GameSheet>
  ),
  args: {
    className: 'px-4 pt-3 md:grid md:grid-cols-2 md:px-6 md:pt-5',
    position: 12,
    correct: 9,
    canFinish: true,
    onExit: () => undefined,
    onFinish: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof EndlessHeader>;

export const Placar: Story = {};

export const SemRespostas: Story = { args: { position: 1, correct: 0, canFinish: false } };

/** Os maiores números esperados, na menor tela: `mobile1` tem 320 px de largura. */
export const TresDigitosEm320: Story = {
  args: { position: 888, correct: 888 },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(window.innerWidth).toBe(320);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    const score = canvas.getByText('Pergunta 888').getBoundingClientRect();
    const finish = canvas.getByRole('button', { name: 'Encerrar' }).getBoundingClientRect();
    await expect(score.right).toBeLessThanOrEqual(finish.left);
    // Uma linha para cada número.
    await expect(score.height).toBeLessThan(30);
  },
};
