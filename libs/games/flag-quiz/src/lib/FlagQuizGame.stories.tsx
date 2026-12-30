import { getCountries, getCountry } from '@countries/countries';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { FlagQuizGame } from './FlagQuizGame';
import { seededRng } from './rng';

const catalog = getCountries();

/** Botão da opção correta da pergunta exibida, descoberto pelo src da bandeira. */
function findOption(canvas: ReturnType<typeof within>, correct: boolean) {
  const src = canvas.getByRole('img', { name: 'Bandeira a identificar' }).getAttribute('src') ?? '';
  const name = getCountry(src.replace('/flags/', '').replace('.svg', ''))?.name ?? '';
  const buttons = within(canvas.getByRole('group', { name: 'Opções de resposta' })).getAllByRole(
    'button',
  );
  const found = buttons.find((b) => (b.textContent?.includes(name) ?? false) === correct);
  if (!found) throw new Error('opção não encontrada');
  return found;
}

const meta: Meta<typeof FlagQuizGame> = {
  title: 'Jogos/Bandeiras/FlagQuizGame',
  component: FlagQuizGame,
  parameters: { layout: 'fullscreen' },
  // rng com seed: a mesma rodada sempre que a story abre
  render: (args) => <FlagQuizGame {...args} rng={seededRng(2026)} />,
  args: { catalog, exitHref: '#' },
};
export default meta;
type Story = StoryObj<typeof FlagQuizGame>;

export const Pergunta: Story = {};

export const AposAcerto: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    await userEvent.click(findOption(canvas, true));
    await expect(canvas.getByRole('status')).toHaveTextContent('Mandou bem!');
  },
};

export const AposErro: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    await userEvent.click(findOption(canvas, false));
    await expect(canvas.getByRole('status')).toHaveTextContent('Resposta correta:');
  },
};

export const Resultado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    for (let i = 0; i < 10; i++) {
      await userEvent.click(findOption(canvas, i % 4 !== 0));
      await userEvent.click(canvas.getByRole('button', { name: 'Continuar' }));
    }
    await expect(canvas.getByText(/de 10 acertos/)).toHaveTextContent('7 de 10 acertos');
  },
};
