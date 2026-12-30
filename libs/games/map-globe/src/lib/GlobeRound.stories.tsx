import type { Meta, StoryObj } from '@storybook/react-vite';
import { useReducer } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { GlobeRound, type GlobeRoundProps, type OpenRoundState } from './GlobeRound';
import { GlobeScreen } from './GlobeScreen';
import { roundReducer, type RoundState } from './round-state';

const bolivia = { code: 'BO', name: 'Bolívia' };
const paraguay = { code: 'PY', name: 'Paraguai' };
const saint = { code: 'VC', name: 'São Vicente e Granadinas' };

const answering: OpenRoundState = {
  status: 'answering',
  questions: [bolivia, paraguay, saint],
  index: 0,
  answers: [],
  maxAttempts: 3,
  misses: [],
};

function Playable(args: GlobeRoundProps) {
  const [state, dispatch] = useReducer(roundReducer, args.state as RoundState);
  if (state.status !== 'answering' && state.status !== 'feedback') return null;
  return (
    <GlobeScreen>
      <GlobeRound
        {...args}
        state={state}
        dispatch={dispatch}
        onContinue={() => dispatch({ type: 'continue' })}
      />
    </GlobeScreen>
  );
}

const meta: Meta<typeof GlobeRound> = {
  title: 'Jogos/Mapa/GlobeRound',
  component: GlobeRound,
  parameters: { layout: 'fullscreen', surface: 'cover' },
  render: (args) => <Playable {...args} />,
  args: {
    state: answering,
    codes: ['BO', 'PY', 'VC', 'BR'],
    prompt: 'both',
    endless: false,
    onContinue: () => undefined,
    onFinish: () => undefined,
    onExit: () => undefined,
  },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => expect(canvasElement.querySelector('[data-globe=ready]')).toBeInTheDocument(),
      { timeout: 10_000 },
    );
  },
};
export default meta;
type Story = StoryObj<typeof GlobeRound>;

export const BandeiraENome: Story = {};

export const SoABandeira: Story = { args: { prompt: 'flag' } };

export const SoONome: Story = { args: { prompt: 'name' } };

export const Selecionado: Story = {
  args: { state: { ...answering, selected: { ...paraguay, time: 0 } } },
};

export const DepoisDeErrar: Story = { args: { state: { ...answering, misses: [paraguay] } } };

export const Acerto: Story = {
  args: {
    state: {
      ...answering,
      status: 'feedback',
      answers: [{ country: bolivia, correct: true, misses: [], gaveUp: false }],
    },
  },
};

export const Erro: Story = {
  args: {
    state: {
      ...answering,
      status: 'feedback',
      misses: [paraguay],
      answers: [{ country: bolivia, correct: false, misses: [paraguay], gaveUp: false }],
    },
  },
};

export const Infinita: Story = { args: { endless: true } };

/** Nome longo na menor tela: `mobile1` tem 320 px de largura. */
export const NomeLongoEm320: Story = {
  args: { state: { ...answering, questions: [saint] } },
  globals: { viewport: { value: 'mobile1' } },
};

/** O mapa não existe nesse endereço. */
export const Falha: Story = {
  args: { worldUrl: '/globe/nao-existe.json' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  },
};
