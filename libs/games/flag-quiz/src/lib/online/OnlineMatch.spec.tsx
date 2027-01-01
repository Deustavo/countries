import { getCountries } from '@countries/countries';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { AnswerRecord } from '../round-state';
import { FakeApi, memoryStorage, playingView, questionOf } from './fake-api';
import { OnlineMatch } from './OnlineMatch';
import type { MatchView } from './protocol';

const catalog = getCountries();
const choice = questionOf('flag-to-name');
const typed = questionOf('type-name');
type FinishedView = Extract<MatchView, { phase: 'finished' }>;

function setup(props: Partial<Parameters<typeof OnlineMatch>[0]> = {}) {
  const api = new FakeApi();
  const navigate = vi.fn();
  const reload = vi.fn();
  render(
    <OnlineMatch
      catalog={catalog}
      apiUrl="https://api.test"
      soloHref="/jogos/bandeiras"
      navigate={navigate}
      reload={reload}
      storage={memoryStorage()}
      createSocket={api.createSocket}
      {...props}
    />,
  );
  return { api, navigate, reload };
}

/** Tela com a partida em andamento. */
function playing(view: MatchView = playingView(choice)) {
  const context = setup();
  act(() => context.api.match().show(view));
  return context;
}

/** A folha desce, e só então a página troca. */
const sheetClosed = () => act(async () => undefined);

const heading = (name: string | RegExp) => screen.getByRole('heading', { level: 1, name });
const answered = (correct: boolean): AnswerRecord => ({
  question: choice,
  correct,
  response: { selectedCode: choice.answer.code },
  review: [],
});

beforeEach(() => {
  vi.useFakeTimers();
  // Movimento reduzido: as telas trocam na hora.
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

describe('espera', () => {
  it('abre procurando, com o tempo, as regras e "Cancelar"', async () => {
    const { api, navigate } = setup();
    expect(heading('Procurando adversário')).toHaveFocus();
    expect(
      screen.getByText(/10 perguntas de países soberanos do nível médio, em até 2 minutos/),
    ).toBeVisible();
    act(() => {
      api.last.open();
      api.last.receive({ type: 'searching' });
      vi.advanceTimersByTime(3_000);
    });
    const timer = screen.getByRole('timer', { name: 'Tempo de espera' });
    expect(timer).toHaveTextContent('0:03');
    // O tempo fica fora da região lida a cada mudança.
    expect(timer.closest('[role="status"]')).toBeNull();

    fireEvent.click(screen.getByRole('link', { name: 'Cancelar' }));
    expect(api.last.readyState).toBe(3);
    await sheetClosed();
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('oferece jogar sozinho depois de 1 minuto, sem parar a busca', async () => {
    const { api, navigate } = setup();
    act(() => {
      api.last.open();
      api.last.receive({ type: 'searching' });
    });
    expect(screen.queryByRole('link', { name: 'Jogar sozinho' })).toBeNull();
    for (let i = 0; i < 6; i++)
      act(() => {
        vi.advanceTimersByTime(10_000);
        api.last.receive('pong');
      });
    expect(screen.getByText(/Há pouca gente jogando agora/)).toBeVisible();
    expect(api.last.readyState).toBe(1);
    fireEvent.click(screen.getByRole('link', { name: 'Jogar sozinho' }));
    await sheetClosed();
    expect(navigate).toHaveBeenCalledWith('/jogos/bandeiras');
  });

  it('para em 5 minutos e pode procurar de novo', () => {
    const { api } = setup();
    act(() => {
      api.last.open();
      api.last.receive({ type: 'searching' });
    });
    for (let i = 0; i < 30; i++)
      act(() => {
        vi.advanceTimersByTime(10_000);
        api.last.receive('pong');
      });
    expect(heading('Ninguém apareceu')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Procurar de novo' }));
    expect(heading('Procurando adversário')).toBeVisible();
  });

  it('conta 3 segundos quando a dupla está pronta', () => {
    const { api } = setup();
    act(() => api.match().show({ phase: 'countdown', remainingMs: 3_000 }));
    expect(heading('Adversário encontrado')).toBeVisible();
    const count = screen.getByRole('timer', { name: 'A partida começa em' });
    expect(count).toHaveTextContent('3');
    act(() => vi.advanceTimersByTime(1_200));
    expect(count).toHaveTextContent('2');
  });

  it('volta a procurar se o adversário some antes do começo', () => {
    const { api } = setup();
    act(() => api.match().show({ phase: 'cancelled' }));
    expect(heading('Procurando adversário')).toBeVisible();
  });
});

describe('indisponível', () => {
  it('sem API, oferece tentar de novo e jogar sozinho', () => {
    setup({ apiUrl: undefined });
    expect(heading('Modo online indisponível')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Jogar sozinho' })).toHaveAttribute(
      'href',
      '/jogos/bandeiras',
    );
  });

  it('pede para recarregar a página antiga', () => {
    const { api, reload } = setup();
    act(() => {
      api.last.open();
      api.last.receive({ type: 'error', code: 'outdated-client' });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Recarregar a página' }));
    expect(reload).toHaveBeenCalled();
  });
});

describe('partida', () => {
  it('mostra a pergunta, o cronômetro e só a posição do adversário', () => {
    playing(playingView(choice, { index: 2, opponent: { index: 4 } }));
    expect(heading('Qual é o país desta bandeira?')).toHaveFocus();
    expect(screen.getByRole('timer', { name: 'Tempo restante: 2 minutos' })).toBeVisible();
    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByRole('timer')).toHaveTextContent('1:30');
    expect(screen.getByText('Adversário na pergunta 5 de 10')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Seu progresso' })).toHaveAttribute(
      'aria-valuetext',
      '2 de 10',
    );
  });

  it('responde pelos atalhos e continua com Enter, sem esperar a API', () => {
    const { api } = playing();
    const options = 'options' in choice ? choice.options : [];
    const key = String(options.findIndex((o) => o.code === choice.answer.code) + 1);
    fireEvent.keyDown(window, { key });
    expect(api.last.sent.at(-1)).toMatchObject({ type: 'answer', question: 0 });
    expect(screen.getByText('Mandou bem!')).toBeVisible();
    expect(screen.queryByText(/pontos/)).toBeNull();

    act(() =>
      api.last.show(
        playingView(choice, {
          current: { answer: answered(true), points: 180 },
          you: { next: typed, handled: 1 },
        }),
      ),
    );
    expect(screen.getByText('+180 pontos')).toBeVisible();
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(api.last.sent.at(-1)).toMatchObject({ type: 'continue', question: 0 });
    expect(heading('Escreva o nome do país desta bandeira')).toBeVisible();
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('avisa na hora do nome errado', () => {
    playing(playingView(typed));
    const field = screen.getByRole('textbox');
    fireEvent.change(field, { target: { value: 'Atlântida' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(screen.getByText(/Nome errado/)).toBeInTheDocument();
    expect(field).toHaveValue('');
  });

  it('avisa da queda, sem tirar a pergunta', () => {
    const { api } = playing();
    act(() => api.last.drop());
    expect(screen.getByText('Reconectando…')).toBeVisible();
    expect(heading('Qual é o país desta bandeira?')).toBeVisible();
  });

  it('mostra o adversário sem conexão', () => {
    playing(playingView(choice, { opponent: { connected: false } }));
    expect(screen.getByText('sem conexão')).toBeInTheDocument();
  });

  it('quem termina antes vê o tempo e o adversário', () => {
    playing(playingView(null, { index: 9, you: { points: 1_240 }, opponent: { index: 5 } }));
    expect(heading('Você terminou!')).toHaveFocus();
    expect(screen.getByText('1.240 pontos')).toBeVisible();
    expect(screen.getByRole('timer')).toHaveTextContent('2:00');
    expect(screen.getByText('Adversário na pergunta 6 de 10')).toBeInTheDocument();
  });

  it('pede confirmação para abandonar, sem responder aos atalhos', async () => {
    const { api, navigate } = playing();
    const sent = api.last.sent.length;
    fireEvent.click(screen.getByRole('button', { name: 'Sair da partida' }));
    expect(screen.getByText(/O seu adversário vence/)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: '1' });
    expect(api.last.sent).toHaveLength(sent);

    fireEvent.click(screen.getByRole('button', { name: 'Abandonar partida' }));
    expect(api.last.sent.at(-1)).toEqual({ type: 'leave' });
    await sheetClosed();
    expect(navigate).toHaveBeenCalledWith('/');
  });
});

describe('resultado', () => {
  const finished = (extra: Partial<FinishedView> = {}): FinishedView => ({
    phase: 'finished',
    reason: 'completed',
    outcome: 'win',
    you: { points: 1_240, correct: 8, mistakes: [catalog[0]] },
    opponent: { points: 980, correct: 1 },
    ...extra,
  });

  it('mostra o placar dos dois e os erros', () => {
    playing(finished());
    expect(heading('Resultado da partida: Você venceu!')).toHaveFocus();
    const scores = screen.getByRole('table', { name: 'Placar' });
    expect(within(scores).getByRole('row', { name: 'Você 1.240 pontos 8 acertos' })).toBeVisible();
    expect(
      within(scores).getByRole('row', { name: 'Adversário 980 pontos 1 acerto' }),
    ).toBeVisible();
    expect(screen.getByText(catalog[0].name)).toBeVisible();
  });

  it.each([
    [{ outcome: 'lose', reason: 'time' }, 'Você perdeu', 'O tempo acabou.'],
    [{ outcome: 'draw', reason: 'time' }, 'Empate!', 'O tempo acabou.'],
    [{ outcome: 'win', reason: 'abandoned' }, 'Você venceu!', 'O adversário abandonou a partida.'],
  ] as const)('explica %j', (extra, title, text) => {
    playing(finished(extra));
    expect(screen.getByRole('heading', { level: 2, name: title })).toBeVisible();
    expect(screen.getByText(text)).toBeVisible();
  });

  it('procura outra partida', () => {
    const { api } = playing(finished());
    fireEvent.click(screen.getByRole('button', { name: 'Procurar outra partida' }));
    expect(heading('Procurando adversário')).toBeVisible();
    expect(api.last.url).toContain('/queue');
  });
});
