import { getCountries } from '@countries/countries';
import { customize, GameSheet } from '@countries/game-kit';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { DEFAULT_CONFIG } from './config';
import { activeConfig, type QuizSettings, selectDifficulty } from './difficulty';
import { FlagQuizSetup, type FlagQuizSetupProps } from './FlagQuizSetup';

const catalog = getCountries();

function Controlled(args: FlagQuizSetupProps) {
  const [settings, setSettings] = useState<QuizSettings>({
    difficulty: args.difficulty,
    custom: args.difficulty === 'custom' ? args.config : null,
  });
  return (
    <GameSheet>
      <FlagQuizSetup
        {...args}
        config={activeConfig(settings, catalog)}
        onChange={(edited) => setSettings(customize(edited))}
        difficulty={settings.difficulty}
        onDifficultyChange={(d) => setSettings(selectDifficulty(settings, d, catalog))}
      />
    </GameSheet>
  );
}

const meta: Meta<typeof FlagQuizSetup> = {
  title: 'Jogos/Bandeiras/FlagQuizSetup',
  component: FlagQuizSetup,
  parameters: { layout: 'fullscreen', surface: 'none' },
  render: (args) => <Controlled {...args} />,
  args: {
    catalog,
    config: DEFAULT_CONFIG,
    difficulty: 'custom',
    exitHref: '#',
    onStart: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof FlagQuizSetup>;

/** Primeira visita. */
export const Facil: Story = { args: { difficulty: 'easy' } };

export const Medio: Story = { args: { difficulty: 'medium' } };

export const Dificil: Story = { args: { difficulty: 'hard' } };

export const Customizado: Story = {};

export const EditarViraCustomizado: Story = {
  args: { difficulty: 'easy' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: '20' }));
    await expect(canvas.getByRole('radio', { name: 'Customizado' })).toBeChecked();
  },
};

export const AjudaDosTipos: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Entenda os tipos de pergunta' }));
    const dialog = await canvas.findByRole('dialog', { name: 'Tipos de pergunta' });
    await expect(within(dialog).getByRole('heading', { level: 3 })).toHaveTextContent(
      'Escolher o país',
    );
  },
};

export const SoEuropaSoberanos: Story = {
  args: { config: { ...DEFAULT_CONFIG, regions: ['Europa'], sovereignOnly: true, size: 5 } },
};

export const ListaAberta: Story = {
  args: { config: { ...DEFAULT_CONFIG, regions: ['Américas'], excluded: ['BR'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Configurações avançadas' }));
    // O conteúdo de cada seção só fica acessível quando a animação de abrir começa.
    await userEvent.click(
      await canvas.findByRole('button', { name: /^Escolher bandeiras/ }, { timeout: 5000 }),
    );
    await userEvent.type(await canvas.findByRole('searchbox', { name: 'Buscar bandeira' }), 'bra');
    await expect(canvas.getByRole('checkbox', { name: 'Brasil' })).not.toBeChecked();
  },
};

export const RodadaInfinita: Story = {
  args: { config: { ...DEFAULT_CONFIG, size: 'endless' } },
};

export const Insuficiente: Story = {
  args: { config: { ...DEFAULT_CONFIG, regions: ['Antártida'] } },
};

export const SemTipos: Story = {
  args: { config: { ...DEFAULT_CONFIG, questionTypes: [] } },
};
