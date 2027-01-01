import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { autoReply, countryOf, finishedView, memoryStorage, playingView } from './fake-api';
import { MapOnlineMatch, type MapOnlineMatchProps } from './MapOnlineMatch';
import type { MapMatchView } from './protocol';

/** Responde pela API: forma a dupla e mostra `view`; sem ela, fica procurando. */
function renderWith(view?: MapMatchView) {
  return function Render(args: MapOnlineMatchProps) {
    return <MapOnlineMatch {...args} storage={memoryStorage()} createSocket={autoReply(view)} />;
  };
}

const shows =
  (text: string | RegExp, { globe = false } = {}): Story['play'] =>
  async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole('heading', { level: 1, name: text })).toBeVisible(),
    );
    if (globe)
      await waitFor(
        () => expect(canvasElement.querySelector('[data-globe=ready]')).toBeInTheDocument(),
        { timeout: 10_000 },
      );
  };

/** Partida online de "Países no mapa", do começo ao resultado, com a API de mentira. */
const meta: Meta<typeof MapOnlineMatch> = {
  title: 'Jogos/Mapa/Online/MapOnlineMatch',
  component: MapOnlineMatch,
  parameters: { layout: 'fullscreen', surface: 'none' },
  args: { apiUrl: 'https://api.test', exitHref: '#', soloHref: '#' },
};
export default meta;
type Story = StoryObj<typeof MapOnlineMatch>;

export const Procurando: Story = { render: renderWith(), play: shows('Procurando adversário') };

/** A dupla está formada: o globo começa a carregar por trás da contagem. */
export const Contagem: Story = {
  render: renderWith({ phase: 'countdown', remainingMs: 3_000 }),
  play: shows('Adversário encontrado'),
};

export const Indisponivel: Story = {
  args: { apiUrl: undefined },
  play: shows('Modo online indisponível'),
};

export const Pergunta: Story = {
  render: renderWith(playingView(countryOf('PE'), { index: 3, opponent: { index: 5 } })),
  play: shows('Encontre no globo Peru', { globe: true }),
};

export const Resposta: Story = {
  render: renderWith(
    playingView(countryOf('PE'), {
      index: 3,
      current: {
        misses: ['BO'],
        attemptsLeft: 2,
        answer: { correct: true, gaveUp: false, misses: ['BO'] },
        points: 150,
      },
    }),
  ),
  play: shows('Encontre no globo Peru', { globe: true }),
};

export const TerminouAntes: Story = {
  render: renderWith(
    playingView(null, { index: 9, you: { points: 1_240 }, opponent: { index: 6 } }),
  ),
  play: shows('Você terminou!'),
};

/** Resultado com a revisão dos países errados, com bandeira e nome. */
export const Vitoria: Story = {
  render: renderWith(finishedView()),
  play: shows(/Você venceu!/),
};

export const Derrota: Story = {
  render: renderWith(
    finishedView({
      reason: 'time',
      outcome: 'lose',
      you: { points: 0, correct: 0, mistakes: [] },
      opponent: { points: 980, correct: 7 },
    }),
  ),
  play: shows(/Você perdeu/),
};
