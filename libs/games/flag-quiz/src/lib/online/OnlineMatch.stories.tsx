import { getCountries } from '@countries/countries';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { FakeApi, memoryStorage, playingView, questionOf } from './fake-api';
import { OnlineMatch, type OnlineMatchProps } from './OnlineMatch';
import type { MatchView } from './protocol';

const catalog = getCountries();
const choice = questionOf('flag-to-name');

/** Responde pela API: forma a dupla e mostra `view`; sem ela, fica procurando. */
function renderWith(view?: MatchView) {
  return function Render(args: OnlineMatchProps) {
    const api = new FakeApi();
    const createSocket = (url: string) => {
      const socket = api.createSocket(url);
      setTimeout(() => {
        // O React monta duas vezes em desenvolvimento: só a conexão ainda aberta responde.
        if (socket.readyState === 3) return;
        if (view && url.includes('/queue')) api.match();
        else {
          socket.open();
          if (view) socket.show(view);
          else socket.receive({ type: 'searching' });
        }
        if (view) api.last.show(view);
      });
      return socket;
    };
    return <OnlineMatch {...args} storage={memoryStorage()} createSocket={createSocket} />;
  };
}

const shows =
  (text: string | RegExp): Story['play'] =>
  async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole('heading', { level: 1, name: text })).toBeVisible(),
    );
  };

const meta: Meta<typeof OnlineMatch> = {
  title: 'Jogos/Bandeiras/OnlineMatch',
  component: OnlineMatch,
  parameters: { layout: 'fullscreen', surface: 'none' },
  args: { catalog, apiUrl: 'https://api.test', exitHref: '#', soloHref: '#' },
};
export default meta;
type Story = StoryObj<typeof OnlineMatch>;

export const Procurando: Story = { render: renderWith(), play: shows('Procurando adversário') };
export const Contagem: Story = {
  render: renderWith({ phase: 'countdown', remainingMs: 3_000 }),
  play: shows('Adversário encontrado'),
};
export const Indisponivel: Story = {
  args: { apiUrl: undefined },
  play: shows('Modo online indisponível'),
};
export const Pergunta: Story = {
  render: renderWith(playingView(choice, { index: 3, opponent: { index: 5 } })),
  play: shows('Qual é o país desta bandeira?'),
};
/** Tempo no fim e adversário sem conexão. */
export const FimDoTempo: Story = {
  render: renderWith(
    playingView(choice, { index: 3, remainingMs: 9_000, opponent: { connected: false } }),
  ),
  play: shows('Qual é o país desta bandeira?'),
};
export const Resposta: Story = {
  render: renderWith(
    playingView(choice, {
      index: 3,
      current: {
        points: 180,
        answer: {
          question: choice,
          correct: true,
          response: { selectedCode: choice.answer.code },
          review: [],
        },
      },
    }),
  ),
  play: shows('Qual é o país desta bandeira?'),
};
export const TerminouAntes: Story = {
  render: renderWith(
    playingView(null, { index: 9, you: { points: 1_240 }, opponent: { index: 6 } }),
  ),
  play: shows('Você terminou!'),
};
export const Vitoria: Story = {
  render: renderWith({
    phase: 'finished',
    reason: 'abandoned',
    outcome: 'win',
    you: { points: 1_240, correct: 8, mistakes: catalog.slice(10, 12) },
    opponent: { points: 980, correct: 7 },
  }),
  play: shows(/Você venceu!/),
};
export const Derrota: Story = {
  render: renderWith({
    phase: 'finished',
    reason: 'time',
    outcome: 'lose',
    you: { points: 0, correct: 0, mistakes: [] },
    opponent: { points: 980, correct: 7 },
  }),
  play: shows(/Você perdeu/),
};
