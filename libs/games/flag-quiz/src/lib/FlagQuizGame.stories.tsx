import { getCountries, getCountry } from '@countries/countries';
import { type ConfigStorage, seededRng } from '@countries/game-kit';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { QuizConfig } from './config';
import { CONFIG_STORAGE_KEY } from './config-storage';
import { FlagQuizGame } from './FlagQuizGame';

const catalog = getCountries();

/** Armazenamento em memória, para as stories não dependerem do `localStorage` do Storybook. */
function memoryStorage(initial?: Partial<QuizConfig>): ConfigStorage {
  const data = new Map<string, string>();
  // Só "Escolher o país", para a story saber responder; os outros tipos têm stories próprias.
  const config = { version: 2, questionTypes: ['flag-to-name'], ...initial };
  data.set(CONFIG_STORAGE_KEY, JSON.stringify(config));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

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

/** Sai da configuração e começa a rodada. */
async function start(canvas: ReturnType<typeof within>) {
  await userEvent.click(await canvas.findByRole('button', { name: 'Começar' }));
  await canvas.findByRole('group', { name: 'Opções de resposta' });
}

const meta: Meta<typeof FlagQuizGame> = {
  title: 'Jogos/Bandeiras/FlagQuizGame',
  component: FlagQuizGame,
  parameters: { layout: 'fullscreen', surface: 'none' },
  // rng com seed: a mesma rodada sempre que a story abre; armazenamento novo a cada render
  render: (args) => (
    <FlagQuizGame {...args} rng={seededRng(2026)} storage={args.storage ?? memoryStorage()} />
  ),
  args: { catalog, exitHref: '#' },
};
export default meta;
type Story = StoryObj<typeof FlagQuizGame>;

export const Configuracao: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('button', { name: 'Começar' })).toBeVisible();
  },
};

export const ConfiguracaoInsuficiente: Story = {
  args: { storage: memoryStorage({ regions: ['Antártida'] }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = await canvas.findByRole('button', { name: 'Começar' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(
      canvas.getByText('Selecione pelo menos 4 bandeiras para começar'),
    ).toBeInTheDocument();
  },
};

export const Pergunta: Story = {
  play: async ({ canvasElement }) => {
    await start(within(canvasElement));
  },
};

export const InicioDireto: Story = {
  args: { startAt: 'round', storage: memoryStorage({ regions: ['Europa'], size: 5 }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    await expect(canvas.queryByRole('button', { name: 'Começar' })).not.toBeInTheDocument();
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '5');
  },
};

/** O "×" durante a rodada pede confirmação. */
export const ConfirmarSaida: Story = {
  args: { startAt: 'round' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Sair da rodada' }));
    const dialog = await canvas.findByRole('alertdialog');
    // A janela aparece aos poucos, e com a máquina ocupada isso passa do prazo de um `waitFor`.
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
    await expect(dialog).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Continuar jogando' })).toHaveFocus();
  },
};

export const AposAcerto: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await start(canvas);
    await userEvent.click(findOption(canvas, true));
    await expect(canvas.getByRole('status')).toHaveTextContent('Mandou bem!');
    await expect(canvas.getByText(/^Visto concedido/)).toBeInTheDocument();
  },
};

export const AposErro: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await start(canvas);
    await userEvent.click(findOption(canvas, false));
    await expect(canvas.getByRole('status')).toHaveTextContent('Resposta correta:');
    await expect(canvas.getByText(/^Visto negado/)).toBeInTheDocument();
  },
};

/** Mais de 10 perguntas: barra contínua no lugar das marcas. */
export const RodadaLonga: Story = {
  args: { startAt: 'round', storage: memoryStorage({ size: 20 }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    for (let i = 0; i < 3; i++) {
      await userEvent.click(findOption(canvas, true));
      await userEvent.click(canvas.getByRole('button', { name: 'Continuar' }));
    }
    await expect(canvas.getByText('4 de 20')).toBeVisible();
  },
};

/** Sem total: o placar e "Encerrar" ficam no lugar do progresso. */
export const RodadaInfinita: Story = {
  args: { startAt: 'round', storage: memoryStorage({ size: 'endless' }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    await expect(canvas.getByText('Pergunta 1')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Encerrar' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  },
};

export const RodadaInfinitaFeedback: Story = {
  args: { ...RodadaInfinita.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    await userEvent.click(findOption(canvas, true));
    await expect(canvas.getByText('1 acerto')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Encerrar' })).not.toHaveAttribute(
      'aria-disabled',
    );
  },
};

export const RodadaInfinitaResultado: Story = {
  args: { ...RodadaInfinita.args },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    for (let i = 0; i < 6; i++) {
      await userEvent.click(findOption(canvas, i % 3 !== 0));
      await userEvent.click(canvas.getByRole('button', { name: 'Continuar' }));
    }
    await userEvent.click(canvas.getByRole('button', { name: 'Encerrar' }));
    await expect(canvas.getByText(/de 6 acertos/)).toHaveTextContent('4 de 6 acertos');
  },
};

export const ResultadoPerfeito: Story = {
  args: { startAt: 'round', storage: memoryStorage({ size: 5 }) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole('group', { name: 'Opções de resposta' });
    for (let i = 0; i < 5; i++) {
      await userEvent.click(findOption(canvas, true));
      await userEvent.click(canvas.getByRole('button', { name: 'Continuar' }));
    }
    await expect(canvas.getByText('Você não errou nenhuma!')).toBeVisible();
  },
};

export const Resultado: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await start(canvas);
    for (let i = 0; i < 10; i++) {
      await userEvent.click(findOption(canvas, i % 4 !== 0));
      await userEvent.click(canvas.getByRole('button', { name: 'Continuar' }));
    }
    await expect(canvas.getByText(/de 10 acertos/)).toHaveTextContent('7 de 10 acertos');
    await expect(canvas.getByRole('button', { name: 'Mudar configuração' })).toBeVisible();
  },
};
