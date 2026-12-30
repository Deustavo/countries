import { getCountries, getCountry } from '@countries/countries';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FlagQuizGame } from './FlagQuizGame';
import { seededRng } from './rng';

const catalog = getCountries();

function renderGame(seed = 1) {
  const user = userEvent.setup();
  render(<FlagQuizGame catalog={catalog} rng={seededRng(seed)} />);
  return user;
}

/** Nome correto da bandeira exibida, a partir do src da imagem. */
function correctName(): string {
  const src = screen.getByRole('img', { name: 'Bandeira a identificar' }).getAttribute('src')!;
  const code = src.replace('/flags/', '').replace('.svg', '');
  return getCountry(code)!.name;
}

function options() {
  return within(screen.getByRole('group', { name: 'Opções de resposta' })).getAllByRole('button');
}

function correctOption() {
  return options().find((b) => b.textContent?.includes(correctName()))!;
}

function wrongOption() {
  return options().find((b) => !b.textContent?.includes(correctName()))!;
}

function progress() {
  return screen.getByRole('progressbar', { name: 'Progresso da rodada' });
}

describe('FlagQuizGame', () => {
  it('mostra a pergunta, a bandeira com alt genérico e 4 opções', () => {
    renderGame();
    expect(
      screen.getByRole('heading', { name: 'Qual é o país desta bandeira?' }),
    ).toBeInTheDocument();
    const img = screen.getByRole('img', { name: 'Bandeira a identificar' });
    expect(img.getAttribute('alt')).not.toContain(correctName());
    expect(options()).toHaveLength(4);
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
  });

  it('acerto: destaca em verde, mostra feedback positivo e bloqueia as opções', async () => {
    const user = renderGame();
    const option = correctOption();
    await user.click(option);

    expect(option.className).toContain('bg-success-soft');
    expect(screen.getByRole('status')).toHaveTextContent('Mandou bem!');
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument();
    for (const b of options()) expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
  });

  it('erro: marca a escolha em vermelho, anima a correta e informa a resposta', async () => {
    const user = renderGame();
    const name = correctName();
    const wrong = wrongOption();
    await user.click(wrong);

    expect(wrong.className).toContain('bg-danger-soft');
    expect(wrong.className).toContain('motion-safe:animate-shake');
    const right = options().find((b) => b.textContent?.includes(name))!;
    expect(right.className).toContain('motion-safe:animate-bounce-reveal');
    expect(right).toHaveAccessibleName(new RegExp(`resposta correta`));
    expect(screen.getByRole('status')).toHaveTextContent(`Resposta correta: ${name}`);
    for (const b of options()) expect(b).toHaveAttribute('aria-disabled', 'true');
  });

  it('não aceita uma segunda escolha na mesma pergunta', async () => {
    const user = renderGame();
    const wrong = wrongOption();
    const right = correctOption();
    await user.click(wrong);
    await user.click(right);
    // A correta continua só "revelada", não vira a escolha do usuário.
    expect(right).toHaveAccessibleName(/\(resposta correta\)$/);
    expect(wrong).toHaveAccessibleName(/sua resposta, incorreta/);
    expect(screen.getByRole('status')).toHaveTextContent('Não foi dessa vez');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
  });

  it('"Continuar" leva à próxima pergunta sem opção selecionada', async () => {
    const user = renderGame();
    const first = screen.getByRole('img').getAttribute('src');
    await user.click(correctOption());
    await user.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(screen.getByRole('img').getAttribute('src')).not.toBe(first);
    for (const b of options()) expect(b).not.toHaveAttribute('aria-disabled');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('teclado: tecla 2 escolhe a segunda opção e Enter continua', async () => {
    const user = renderGame();
    const second = options()[1];
    await user.keyboard('2');
    expect(second).toHaveAttribute('aria-disabled', 'true');
    expect(second).toHaveAccessibleName(/sua resposta/);

    // O foco vai para "Continuar"; Enter aciona o botão uma única vez.
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
    expect(options()[0]).not.toHaveAttribute('aria-disabled');
  });

  it('teclado: Enter continua mesmo com o foco fora do botão', async () => {
    const user = renderGame();
    await user.keyboard('1');
    act(() => (document.activeElement as HTMLElement).blur());
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(options()[0]).not.toHaveAttribute('aria-disabled');
  });

  it('ao fim de 10 perguntas mostra o resultado, os erros e permite jogar de novo', async () => {
    const user = renderGame(5);
    const missed: string[] = [];
    for (let i = 0; i < 10; i++) {
      if (i % 3 === 0) {
        missed.push(correctName());
        await user.click(wrongOption());
      } else {
        await user.click(correctOption());
      }
      expect(progress()).toHaveAttribute('aria-valuenow', String(i + 1));
      await user.click(screen.getByRole('button', { name: 'Continuar' }));
    }

    expect(screen.getByText(/de 10 acertos/)).toHaveTextContent('6 de 10 acertos');
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual(missed);

    await user.click(screen.getByRole('button', { name: 'Jogar novamente' }));
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
    expect(options()).toHaveLength(4);
  });

  it('o botão de sair leva à página inicial', () => {
    renderGame();
    expect(screen.getByRole('link', { name: 'Sair da rodada' })).toHaveAttribute('href', '/');
  });
});
