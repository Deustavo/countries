import type { Meta, StoryObj } from '@storybook/react-vite';
import { MatchHeader } from './OnlineMatch';

const endsIn = (ms: number) => performance.now() + ms;
const you = { index: 3, current: {}, results: [true, false, true] };
const opponent = { index: 5, done: false, connected: true };

/**
 * Cabeçalho da partida, que a tela da pergunta de cada jogo põe onde quiser. As peças (`MatchCountdown`,
 * `MatchStanding`, `ReconnectingNotice`) também são exportadas, para outro arranjo.
 */
const meta: Meta<typeof MatchHeader> = {
  title: 'Jogos/Online/MatchHeader',
  component: MatchHeader,
  parameters: { layout: 'padded' },
  args: { you, opponent, reconnecting: false, onExit: () => undefined },
  // O fim da partida conta do momento em que a story abre.
  render: (args) => <MatchHeader {...args} endsAt={endsIn(95_000)} />,
};
export default meta;
type Story = StoryObj<typeof MatchHeader>;

export const Jogando: Story = {};
export const FimDoTempo: Story = {
  render: (args) => <MatchHeader {...args} endsAt={endsIn(8_000)} />,
};
export const AdversarioTerminou: Story = { args: { opponent: { ...opponent, done: true } } };
export const AdversarioSemConexao: Story = {
  args: { opponent: { ...opponent, connected: false } },
};
export const Reconectando: Story = { args: { reconnecting: true } };
export const VoceTerminou: Story = {
  args: { you: { index: 9, current: null, results: Array.from({ length: 10 }, () => true) } },
};
