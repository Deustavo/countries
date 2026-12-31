import { getCountries } from '@countries/countries';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { createLevels, customize, type GameSettings } from './difficulty';
import { GameSheet } from './GameSheet';
import { DEFAULT_POOL_CONFIG, type PoolConfig } from './pool';
import { RoundSetup, type SetupWords } from './RoundSetup';

const catalog = getCountries();
const { activeConfig, selectDifficulty } = createLevels(DEFAULT_POOL_CONFIG);

/** Só o que é comum aos jogos; as telas completas estão nas stories de cada um. */
function CommonSetup({ words, custom }: { words: SetupWords; custom?: PoolConfig }) {
  const [settings, setSettings] = useState<GameSettings<PoolConfig>>(
    custom ? customize(custom) : { difficulty: 'easy', custom: null },
  );
  return (
    <GameSheet>
      <RoundSetup
        catalog={catalog}
        config={activeConfig(settings, catalog)}
        onChange={(config) => setSettings(customize(config))}
        difficulty={settings.difficulty}
        onDifficultyChange={(d) => setSettings(selectDifficulty(settings, d, catalog))}
        onStart={() => undefined}
        exitHref="#"
        words={words}
      />
    </GameSheet>
  );
}

const meta: Meta<typeof CommonSetup> = {
  title: 'Jogos/Comum/RoundSetup',
  component: CommonSetup,
  parameters: { layout: 'fullscreen', surface: 'none' },
};
export default meta;
type Story = StoryObj<typeof CommonSetup>;

const paises: SetupWords = {
  one: 'país',
  many: 'países',
  gender: 'masculine',
  attempts: 'Tentativas por pergunta',
};

export const Paises: Story = { args: { words: paises } };

export const Bandeiras: Story = {
  args: {
    words: {
      one: 'bandeira',
      many: 'bandeiras',
      gender: 'feminine',
      attempts: 'Tentativas para escrever o nome',
    },
  },
};

export const AvancadasAbertas: Story = {
  args: { words: paises },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Configurações avançadas' }));
    await expect(await canvas.findByRole('group', { name: 'Continentes' })).toBeVisible();
  },
};

/** As avançadas já vêm abertas. */
export const Insuficiente: Story = {
  args: { words: paises, custom: { ...DEFAULT_POOL_CONFIG, regions: ['Antártida'] } },
};
