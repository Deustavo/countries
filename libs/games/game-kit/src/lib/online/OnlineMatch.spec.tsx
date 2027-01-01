import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { FakeApi, memoryStorage } from './fake-api';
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

function setup(props: Partial<Props> = {}) {
  const api = new FakeApi();
  const navigate = vi.fn();
  const { container } = render(
    <OnlineMatch<TestCurrent, TestQuestion, TestMistake, TestAction>
      game={TEST_GAME}
      apiUrl="https://api.test"
      soloHref="/jogos/teste"
      navigate={navigate}
      storage={memoryStorage()}
      createSocket={api.createSocket}
      rules="Regras do jogo de teste."
      reviewEmptyMessage="Nada para revisar"
      codeLabel="P Teste online"
      mistakeItem={testMistakeItem}
      renderQuestion={(q) => <TestQuestionScreen {...q} />}
      {...props}
    />,
  );
  return { api, navigate, container };
}

const heading = (name: string | RegExp) => screen.getByRole('heading', { level: 1, name });
const sheetClosed = () => act(async () => undefined);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('o que vem do jogo', () => {
  it('mostra as regras do jogo na busca, pela fila do jogo', () => {
    const { api } = setup();
    expect(heading('Procurando adversário')).toHaveFocus();
    expect(screen.getByText('Regras do jogo de teste.')).toBeVisible();
    expect(api.last.url).toBe('wss://api.test/queue/test');
  });

  it('desenha a pergunta do jogo com o cabeçalho comum, numa folha', () => {
    const { api, container } = setup();
    act(() => api.match().show(testPlayingView(question, { opponent: { index: 4 } })));
    expect(heading(question.prompt)).toBeVisible();
    expect(screen.getByRole('timer', { name: 'Tempo restante: 2 minutos' })).toBeVisible();
    expect(screen.getByText('Adversário na pergunta 5 de 10')).toBeInTheDocument();
    expect(container.querySelector('[data-game-sheet]')).not.toBeNull();
    expect(container).toHaveTextContent('P<TESTE<ONLINE<<PERGUNTA<1<DE<10');

    fireEvent.click(screen.getByRole('button', { name: 'Peru' }));
    expect(api.last.sent.at(-1)).toMatchObject({
      type: 'answer',
      question: 0,
      action: { type: 'choose', option: 'Peru' },
    });
    expect(screen.getByText('Certo!')).toBeVisible();
  });

  it('descreve cada erro do resultado com a linha do jogo', () => {
    const { api, container } = setup();
    const view: TestView = {
      phase: 'finished',
      reason: 'completed',
      outcome: 'lose',
      you: { points: 100, correct: 1, mistakes: [{ code: 'PE', name: 'Peru' }] },
      opponent: { points: 900, correct: 9 },
    };
    act(() => api.match().show(view));
    expect(screen.getByText('Peru')).toBeVisible();
    expect(container.querySelector('img[src="/flags/pe.svg"]')).not.toBeNull();
  });

  it('usa o texto do jogo quando não há o que revisar', () => {
    const { api } = setup();
    act(() =>
      api.match().show({
        phase: 'finished',
        reason: 'time',
        outcome: 'lose',
        you: { points: 0, correct: 0, mistakes: [] },
        opponent: { points: 900, correct: 9 },
      }),
    );
    expect(screen.getByText('Nada para revisar')).toBeVisible();
  });

  it('monta `preparing` só enquanto a dupla está formada', () => {
    const { api } = setup({ preparing: <p>preparando</p> });
    expect(screen.queryByText('preparando')).toBeNull();
    act(() => api.match().show({ phase: 'countdown', remainingMs: 3_000 }));
    expect(heading('Adversário encontrado')).toBeVisible();
    expect(screen.getByText('preparando')).toBeInTheDocument();
    act(() => api.last.show(testPlayingView(question)));
    expect(screen.queryByText('preparando')).toBeNull();
  });
});

describe('pergunta em tela cheia', () => {
  /** Tela cheia de mentira: desce na hora e avisa, como o `GlobeScreen`. */
  function FullQuestion(props: Parameters<Props['renderQuestion']>[0]) {
    const { closing, onClosed } = props;
    useEffect(() => {
      if (closing) onClosed();
    }, [closing, onClosed]);
    return (
      <div data-full-question="">
        <TestQuestionScreen {...props} full />
      </div>
    );
  }
  const full = (): Partial<Props> => ({
    layout: 'full',
    renderQuestion: (q) => <FullQuestion {...q} />,
  });

  it('não põe a pergunta numa folha, e o cabeçalho vem pela tela do jogo', () => {
    const { api, container } = setup(full());
    act(() => api.match().show(testPlayingView(question)));
    expect(heading(question.prompt)).toBeVisible();
    expect(container.querySelector('[data-game-sheet]')).toBeNull();
    expect(container.querySelector('[data-full-question] header')).not.toBeNull();
    expect(screen.getByRole('progressbar', { name: 'Seu progresso' })).toBeVisible();
  });

  it('sai depois de a tela do jogo descer', async () => {
    const { api, navigate } = setup(full());
    act(() => api.match().show(testPlayingView(question)));
    fireEvent.click(screen.getByRole('button', { name: 'Sair da partida' }));
    fireEvent.click(screen.getByRole('button', { name: 'Abandonar partida' }));
    expect(api.last.sent.at(-1)).toEqual({ type: 'leave' });
    await sheetClosed();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('a espera pelo outro volta à folha', () => {
    const { api, container } = setup(full());
    act(() => api.match().show(testPlayingView(null, { index: 9, you: { points: 700 } })));
    expect(heading('Você terminou!')).toHaveFocus();
    expect(container.querySelector('[data-game-sheet]')).not.toBeNull();
    expect(screen.getByRole('timer')).toHaveTextContent('2:00');
  });

  it('pausa a pergunta com a confirmação aberta', () => {
    const { api } = setup(full());
    act(() => api.match().show(testPlayingView(question)));
    const sent = api.last.sent.length;
    fireEvent.click(screen.getByRole('button', { name: 'Sair da partida' }));
    fireEvent.click(screen.getByRole('button', { name: 'Peru', hidden: true }));
    expect(api.last.sent).toHaveLength(sent);
  });
});
