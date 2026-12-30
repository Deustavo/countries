import { getCountries } from '@countries/countries';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import { FlagQuizSetup, type FlagQuizSetupProps } from './FlagQuizSetup';
import { GameSheet } from './GameSheet';

const catalog = getCountries();

function Controlled(args: FlagQuizSetupProps) {
  const [config, setConfig] = useState<QuizConfig>(args.config);
  return (
    <GameSheet>
      <FlagQuizSetup {...args} config={config} onChange={setConfig} />
    </GameSheet>
  );
}

const meta: Meta<typeof FlagQuizSetup> = {
  title: 'Jogos/Bandeiras/FlagQuizSetup',
  component: FlagQuizSetup,
  parameters: { layout: 'fullscreen', surface: 'none' },
  render: (args) => <Controlled {...args} />,
  args: { catalog, config: DEFAULT_CONFIG, exitHref: '#', onStart: () => undefined },
};
export default meta;
type Story = StoryObj<typeof FlagQuizSetup>;

export const Padrao: Story = {};

export const SoEuropaSoberanos: Story = {
  args: { config: { ...DEFAULT_CONFIG, regions: ['Europa'], sovereignOnly: true, size: 5 } },
};

export const ListaAberta: Story = {
  args: { config: { ...DEFAULT_CONFIG, regions: ['Américas'], excluded: ['BR'] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText(/^Escolher bandeiras/));
    // A lista só fica acessível quando a animação de abrir começa.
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
