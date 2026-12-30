import { getCountries } from '@countries/countries';
import { customize, GameSheet } from '@countries/game-kit';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import {
  activeConfig,
  DEFAULT_CONFIG,
  globeCatalog,
  type MapSettings,
  selectDifficulty,
} from './config';
import { MapGlobeSetup, type MapGlobeSetupProps } from './MapGlobeSetup';

const catalog = globeCatalog(getCountries());

function Controlled(args: MapGlobeSetupProps) {
  const [settings, setSettings] = useState<MapSettings>({
    difficulty: args.difficulty,
    custom: args.difficulty === 'custom' ? args.config : null,
  });
  return (
    <GameSheet>
      <MapGlobeSetup
        {...args}
        config={activeConfig(settings, catalog)}
        onChange={(edited) => setSettings(customize(edited))}
        difficulty={settings.difficulty}
        onDifficultyChange={(d) => setSettings(selectDifficulty(settings, d, catalog))}
      />
    </GameSheet>
  );
}

const meta: Meta<typeof MapGlobeSetup> = {
  title: 'Jogos/Mapa/MapGlobeSetup',
  component: MapGlobeSetup,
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
type Story = StoryObj<typeof MapGlobeSetup>;

/** Primeira visita. */
export const Facil: Story = { args: { difficulty: 'easy' } };

export const Medio: Story = { args: { difficulty: 'medium' } };

export const Dificil: Story = { args: { difficulty: 'hard' } };

export const Customizado: Story = {
  args: { config: { ...DEFAULT_CONFIG, prompt: 'flag', regions: ['Europa'], size: 'endless' } },
};

export const EditarViraCustomizado: Story = {
  args: { difficulty: 'easy' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Só o nome' }));
    await expect(canvas.getByRole('radio', { name: 'Customizado' })).toBeChecked();
  },
};
