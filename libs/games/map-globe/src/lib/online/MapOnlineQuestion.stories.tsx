import { MatchHeader } from '@countries/game-kit/online';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { GLOBE_COLUMN } from '../GlobeRound';
import { countryOf, playingView } from './fake-api';
import { MapOnlineQuestion } from './MapOnlineQuestion';
import type { MapCurrentQuestion } from './protocol';

type StoryArgs = {
  index: number;
  current: Partial<MapCurrentQuestion>;
  opponent: { index: number; done: boolean; connected: boolean };
  remainingMs: number;
  reconnecting: boolean;
};

const bolivia = countryOf('BO');
const CODES = ['BO', 'PY', 'PE', 'CL', 'AR', 'BR', 'VC', 'LA'];

/** A pergunta com o cabeçalho da partida, como o `MapOnlineMatch` a monta. */
function Render({ index, current, opponent, remainingMs, reconnecting }: StoryArgs) {
  const { you } = playingView(bolivia, { index, current, opponent });
  // O fim da partida conta do momento em que a story abre.
  const endsAt = performance.now() + remainingMs;
  return (
    <MapOnlineQuestion
      index={index}
      current={you.current as MapCurrentQuestion}
      you={you}
      opponent={{ ...opponent }}
      header={
        <MatchHeader
          you={you}
          opponent={opponent}
          endsAt={endsAt}
          reconnecting={reconnecting}
          onExit={() => undefined}
          className={GLOBE_COLUMN}
        />
      }
      endsAt={endsAt}
      reconnecting={reconnecting}
      paused={false}
      closing={false}
      onClosed={() => undefined}
      onAction={() => undefined}
      onContinue={() => undefined}
      onExit={() => undefined}
      codes={CODES}
    />
  );
}

/**
 * Pergunta da partida online do mapa: o globo do jogo sozinho, com bandeira e nome, o cronômetro e o
 * andamento do adversário no cabeçalho.
 */
const meta: Meta<StoryArgs> = {
  title: 'Jogos/Mapa/Online/MapOnlineQuestion',
  parameters: { layout: 'fullscreen', surface: 'cover' },
  render: (args) => <Render {...args} />,
  args: {
    index: 3,
    current: {},
    opponent: { index: 5, done: false, connected: true },
    remainingMs: 95_000,
    reconnecting: false,
  },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => expect(canvasElement.querySelector('[data-globe=ready]')).toBeInTheDocument(),
      { timeout: 10_000 },
    );
  },
};
export default meta;
type Story = StoryObj<StoryArgs>;

export const Pergunta: Story = {};

export const DepoisDeErrar: Story = { args: { current: { misses: ['PY'], attemptsLeft: 2 } } };

/** Resta uma tentativa; um dos erros é uma área do globo fora do catálogo (o nome vem do mapa). */
export const UltimaTentativa: Story = {
  args: { current: { misses: ['PY', 'PM'], attemptsLeft: 1 } },
};

/** A correção aparece na hora; os pontos ainda não chegaram da API. */
export const AcertoSemPontos: Story = {
  args: { current: { answer: { correct: true, gaveUp: false, misses: [] } } },
};

export const AcertoComPontos: Story = {
  args: { current: { answer: { correct: true, gaveUp: false, misses: [] }, points: 180 } },
};

export const TerceiroErro: Story = {
  args: {
    current: {
      misses: ['PY', 'PE', 'CL'],
      attemptsLeft: 0,
      answer: { correct: false, gaveUp: false, misses: ['PY', 'PE', 'CL'] },
      points: 0,
    },
  },
};

export const NaoSei: Story = {
  args: { current: { answer: { correct: false, gaveUp: true, misses: [] }, points: 0 } },
};

export const Reconectando: Story = { args: { reconnecting: true } };

/** Tempo no fim e adversário sem conexão. */
export const FimDoTempo: Story = {
  args: { remainingMs: 9_000, opponent: { index: 5, done: false, connected: false } },
};

export const AdversarioTerminou: Story = {
  args: { opponent: { index: 9, done: true, connected: true } },
};

/** Nome longo na menor tela: `mobile1` tem 320 px de largura. */
export const NomeLongoEm320: Story = {
  args: { current: { target: countryOf('VC') } },
  globals: { viewport: { value: 'mobile1' } },
};
