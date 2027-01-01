import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { autoReply, memoryStorage } from './fake-api';
import { OnlineMatch, type OnlineMatchProps } from './OnlineMatch';
import {
  QUESTIONS,
  TEST_GAME,
  TestQuestionScreen,
  type TestAction,
  type TestCurrent,
  type TestMistake,
  type TestQuestion,
  type TestView,
  testMistakeItem,
  testPlayingView,
} from './test-game';

type Props = OnlineMatchProps<TestCurrent, TestQuestion, TestMistake, TestAction>;
const [question] = QUESTIONS;

/** Responde pela API: forma a dupla e mostra `view`; sem ela, fica procurando. */
function renderWith(view?: TestView) {
  return function Render(args: Props) {
    return (
      <OnlineMatch<TestCurrent, TestQuestion, TestMistake, TestAction>
        {...args}
        storage={memoryStorage()}
        createSocket={autoReply(view)}
      />
    );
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

/** O modo online genérico, com um jogo de mentira; as telas de cada jogo ficam nas stories dele. */
const meta: Meta<Props> = {
  title: 'Jogos/Online/OnlineMatch',
  component: OnlineMatch,
  parameters: { layout: 'fullscreen', surface: 'none' },
  args: {
    game: TEST_GAME,
    apiUrl: 'https://api.test',
    exitHref: '#',
    soloHref: '#',
    rules: '10 perguntas do jogo de teste, em até 2 minutos.',
    reviewEmptyMessage: 'Nada para revisar',
    codeLabel: 'P Teste online',
    mistakeItem: testMistakeItem,
    renderQuestion: (props) => <TestQuestionScreen {...props} />,
  },
};
export default meta;
type Story = StoryObj<Props>;

export const Procurando: Story = { render: renderWith(), play: shows('Procurando adversário') };

/** A contagem, com o que o jogo adianta (`preparing`) montado ao lado, sem aparecer. */
export const ContagemPreparando: Story = {
  args: { preparing: <span hidden>globo carregando</span> },
  render: renderWith({ phase: 'countdown', remainingMs: 3_000 }),
  play: shows('Adversário encontrado'),
};

/** `layout="sheet"` (padrão): a pergunta na folha, com o cabeçalho comum. */
export const PerguntaNaFolha: Story = {
  render: renderWith(testPlayingView(question, { index: 3, opponent: { index: 5 } })),
  play: shows(question.prompt),
};

/** `layout="full"`: a pergunta ocupa a tela e põe o cabeçalho onde quer, sem folha. */
export const PerguntaEmTelaCheia: Story = {
  args: {
    layout: 'full',
    renderQuestion: (props) => <TestQuestionScreen {...props} full />,
  },
  render: renderWith(
    testPlayingView(question, { index: 3, remainingMs: 9_000, opponent: { connected: false } }),
  ),
  play: shows(question.prompt),
};

/** Em tela cheia, a espera pelo outro volta à folha. */
export const TerminouAntesEmTelaCheia: Story = {
  args: { layout: 'full' },
  render: renderWith(
    testPlayingView(null, { index: 9, you: { points: 1_240 }, opponent: { index: 6 } }),
  ),
  play: shows('Você terminou!'),
};

/** A revisão usa a linha de cada erro que o jogo dá (`mistakeItem`). */
export const ResultadoComErros: Story = {
  render: renderWith({
    phase: 'finished',
    reason: 'completed',
    outcome: 'draw',
    you: {
      points: 980,
      correct: 8,
      mistakes: [
        { code: 'PE', name: 'Peru' },
        { code: 'NP', name: 'Nepal' },
      ],
    },
    opponent: { points: 980, correct: 8 },
  }),
  play: shows(/Empate!/),
};

/** Sem erros para mostrar, o texto é o do jogo (`reviewEmptyMessage`). */
export const ResultadoSemRevisao: Story = {
  render: renderWith({
    phase: 'finished',
    reason: 'time',
    outcome: 'lose',
    you: { points: 0, correct: 0, mistakes: [] },
    opponent: { points: 980, correct: 7 },
  }),
  play: shows(/Você perdeu/),
};
