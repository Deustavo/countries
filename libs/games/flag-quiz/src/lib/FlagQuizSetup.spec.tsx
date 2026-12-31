import { getCountries } from '@countries/countries';
import { customize } from '@countries/game-kit';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import { activeConfig, type QuizSettings, selectDifficulty } from './difficulty';
import { FlagQuizSetup } from './FlagQuizSetup';

const catalog = getCountries();

/**
 * Por padrão, parte de "Customizado" com o catálogo inteiro; `settings` abre em outra dificuldade.
 * Abre as configurações avançadas, que os testes daqui usam.
 */
function renderSetup(initial: Partial<QuizConfig> = {}, settings?: QuizSettings) {
  const onStart = vi.fn();
  const changes: QuizConfig[] = [];
  function Controlled() {
    const [state, setState] = useState<QuizSettings>(
      settings ?? customize({ ...DEFAULT_CONFIG, ...initial }),
    );
    return (
      <FlagQuizSetup
        catalog={catalog}
        config={activeConfig(state, catalog)}
        difficulty={state.difficulty}
        onDifficultyChange={(d) => setState(selectDifficulty(state, d, catalog))}
        onChange={(c) => {
          changes.push(c);
          setState(customize(c));
        }}
        onStart={onStart}
        exitHref="/"
      />
    );
  }
  const user = userEvent.setup();
  render(<Controlled />);
  const advanced = screen.getByRole('button', { name: 'Configurações avançadas' });
  if (advanced.getAttribute('aria-expanded') === 'false') fireEvent.click(advanced);
  return { user, onStart, changes };
}

const chip = (name: string) =>
  within(screen.getByRole('group', { name: 'Continentes' })).getByRole('checkbox', {
    name: new RegExp(`^${name}(\\s|\\(|$)`),
  });
const sizeRadio = (name: string) =>
  within(screen.getByRole('group', { name: 'Tamanho da rodada' })).getByRole('radio', { name });
const attemptsGroup = () => screen.getByRole('group', { name: 'Tentativas para escrever o nome' });
const typesGroup = () => screen.getByRole('group', { name: 'Tipos de pergunta' });
const typeChip = (name: string) => within(typesGroup()).getByRole('checkbox', { name });
const summary = () =>
  screen
    .getByText(/bandeiras? selecionadas?|Selecione pelo menos/)
    .closest<HTMLElement>('[aria-live="polite"]');
const startButton = () => screen.getByRole('button', { name: 'Começar' });
const flagList = () => screen.getByRole('group', { name: 'Bandeiras' });
const tile = (name: string) => within(flagList()).getByRole('checkbox', { name });

const listToggle = () => screen.getByRole('button', { name: /^Escolher bandeiras/ });

/** Alterna a lista "Escolher bandeiras", que começa fechada e sem as bandeiras montadas. */
async function toggleList(user: ReturnType<typeof userEvent.setup>) {
  await user.click(listToggle());
}

async function onlyRegion(user: ReturnType<typeof userEvent.setup>, keep: string) {
  for (const r of ['África', 'Américas', 'Ásia', 'Europa', 'Oceania', 'Antártida']) {
    if (r !== keep) await user.click(chip(r));
  }
}

// A lista completa tem 241 bandeiras; as consultas por papel nela são lentas no jsdom.
describe('FlagQuizSetup', { timeout: 30_000 }, () => {
  it('mostra as opções e "Começar", sem nenhuma pergunta', () => {
    renderSetup();
    expect(screen.getByRole('heading', { name: 'Configure sua rodada' })).toBeInTheDocument();
    expect(startButton()).toBeInTheDocument();
    expect(screen.queryByText('Qual é o país desta bandeira?')).not.toBeInTheDocument();
  });

  it('o botão de fechar leva à página inicial', () => {
    renderSetup();
    expect(screen.getByRole('link', { name: 'Sair do jogo' })).toHaveAttribute('href', '/');
  });

  it('catálogo inteiro: os 6 continentes marcados, catálogo inteiro e rodada de 10', () => {
    renderSetup();
    const group = screen.getByRole('group', { name: 'Continentes' });
    const chips = within(group).getAllByRole('checkbox');
    expect(chips).toHaveLength(6);
    for (const c of chips) expect(c).toBeChecked();
    expect(summary()).toHaveTextContent('241 bandeiras selecionadas Rodada de 10 perguntas');
    expect(screen.getByText(/^Escolher bandeiras/)).toHaveTextContent(
      'Escolher bandeiras (241 de 241)',
    );
    expect(screen.getByRole('switch', { name: 'Só países soberanos' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(sizeRadio('10')).toBeChecked();
  });

  it('tipos de pergunta: os quatro vêm marcados, em ordem fixa, num grupo rotulado', () => {
    renderSetup();
    const chips = within(typesGroup()).getAllByRole('checkbox');
    expect(chips.map((c) => c.closest('label')?.textContent)).toEqual([
      'Escolher o país',
      'Escolher a bandeira',
      'Escrever o nome',
      'Ligar os pares',
    ]);
    for (const c of chips) expect(c).toBeChecked();
  });

  it('desmarcar e remarcar um tipo mantém a ordem fixa', async () => {
    const { user, changes } = renderSetup();
    await user.click(typeChip('Escolher o país'));
    expect(changes.at(-1)?.questionTypes).toEqual(['name-to-flag', 'type-name', 'match-pairs']);
    await user.click(typeChip('Escolher o país'));
    expect(changes.at(-1)?.questionTypes).toEqual(DEFAULT_CONFIG.questionTypes);
  });

  it('nenhum tipo marcado bloqueia "Começar" com a mensagem', async () => {
    const { user, onStart } = renderSetup({ questionTypes: ['type-name'] });
    await user.click(typeChip('Escrever o nome'));
    expect(summary()).toHaveTextContent('Selecione pelo menos um tipo de pergunta para começar');
    expect(startButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(startButton());
    expect(onStart).not.toHaveBeenCalled();
  });

  it('sem tipos e sem bandeiras suficientes, a mensagem é a das bandeiras', () => {
    renderSetup({ questionTypes: [], regions: ['Antártida'] });
    expect(summary()).toHaveTextContent('Selecione pelo menos 4 bandeiras para começar');
  });

  it('cada continente mostra quantas bandeiras traz, considerando a soberania', async () => {
    const { user } = renderSetup();
    expect(chip('Europa')).toHaveAccessibleName(/^Europa\s*\(56\)$/);
    expect(chip('Antártida')).toHaveAccessibleName(/^Antártida\s*\(3\)$/);
    await user.click(screen.getByRole('switch', { name: 'Só países soberanos' }));
    expect(chip('Europa')).toHaveAccessibleName(/^Europa\s*\(45\)$/);
    expect(chip('Antártida')).toHaveAccessibleName(/^Antártida\s*\(0\)$/);
  });

  it('só Europa deixa só as bandeiras europeias no conjunto', async () => {
    const { user, changes } = renderSetup();
    await onlyRegion(user, 'Europa');
    expect(changes.at(-1)?.regions).toEqual(['Europa']);
    expect(summary()).toHaveTextContent('56 bandeiras selecionadas');
    await toggleList(user);
    const tiles = within(flagList()).getAllByRole('checkbox');
    expect(tiles).toHaveLength(56);
    expect(screen.getByRole('group', { name: 'Europa' })).toBeInTheDocument();
  });

  it('"Só países soberanos" tira os territórios', async () => {
    const { user } = renderSetup();
    await user.click(screen.getByRole('switch', { name: 'Só países soberanos' }));
    expect(summary()).toHaveTextContent('194 bandeiras selecionadas');
    await toggleList(user);
    expect(within(flagList()).queryByRole('checkbox', { name: 'Groenlândia' })).toBeNull();
    expect(within(flagList()).queryByRole('checkbox', { name: 'Aruba' })).toBeNull();
  });

  it('desmarcar uma bandeira a exclui e atualiza o resumo', async () => {
    const { user, changes } = renderSetup();
    await toggleList(user);
    expect(tile('Brasil')).toBeChecked();
    await user.click(tile('Brasil'));
    expect(tile('Brasil')).not.toBeChecked();
    expect(changes.at(-1)?.excluded).toEqual(['BR']);
    expect(summary()).toHaveTextContent('240 bandeiras selecionadas');
    expect(screen.getByText(/^Escolher bandeiras/)).toHaveTextContent('(240 de 241)');
  });

  it('a exclusão sobrevive a desmarcar e remarcar as Américas', async () => {
    const { user } = renderSetup();
    await toggleList(user);
    await user.click(tile('Brasil'));
    await user.click(chip('Américas'));
    expect(within(flagList()).queryByRole('checkbox', { name: 'Brasil' })).toBeNull();
    await user.click(chip('Américas'));
    expect(tile('Brasil')).not.toBeChecked();
  });

  it('a busca ignora acentos e não muda quais estão marcadas', async () => {
    const { user, changes } = renderSetup();
    await toggleList(user);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar bandeira' }), 'sao');
    const names = within(flagList())
      .getAllByRole('checkbox')
      .map((b) => b.closest('label')?.textContent);
    expect(names).toContain('São Tomé e Príncipe');
    expect(names.every((n) => n?.startsWith('São'))).toBe(true);
    expect(changes).toHaveLength(0);
    expect(summary()).toHaveTextContent('241 bandeiras selecionadas');
  });

  it('"Excluir todas" e "Incluir todas" valem só para as visíveis', async () => {
    const { user } = renderSetup();
    await toggleList(user);
    const search = screen.getByRole('searchbox', { name: 'Buscar bandeira' });
    await user.type(search, 'ilhas');
    const visible = within(flagList()).getAllByRole('checkbox');
    expect(visible).toHaveLength(14);
    await user.click(screen.getByRole('button', { name: 'Excluir todas' }));
    for (const b of within(flagList()).getAllByRole('checkbox')) expect(b).not.toBeChecked();
    expect(summary()).toHaveTextContent('227 bandeiras selecionadas');

    await user.clear(search);
    expect(tile('Brasil')).toBeChecked();
    expect(tile('Ilhas Faroé')).not.toBeChecked();

    await user.type(search, 'ilhas');
    await user.click(screen.getByRole('button', { name: 'Incluir todas' }));
    expect(summary()).toHaveTextContent('241 bandeiras selecionadas');
  });

  it('escolher 5 muda o tamanho da rodada', async () => {
    const { user, changes } = renderSetup();
    await user.click(sizeRadio('5'));
    expect(changes.at(-1)?.size).toBe(5);
    expect(summary()).toHaveTextContent('Rodada de 5 perguntas');
  });

  it('tentativas: 1, 2, 3 ou infinitas, com 3 por padrão', () => {
    renderSetup();
    const radios = within(attemptsGroup()).getAllByRole('radio');
    expect(radios.map((r) => r.closest('label')?.textContent)).toEqual([
      '1',
      '2',
      '3',
      'Infinitas',
    ]);
    expect(within(attemptsGroup()).getByRole('radio', { name: '3' })).toBeChecked();
  });

  it('escolher tentativas infinitas muda só essa quantidade', async () => {
    const { user, changes } = renderSetup();
    await user.click(within(attemptsGroup()).getByRole('radio', { name: 'Infinitas' }));
    expect(changes).toEqual([{ ...DEFAULT_CONFIG, maxAttempts: 'unlimited' }]);
    expect(sizeRadio('10')).toBeChecked();
  });

  it('as tentativas continuam disponíveis sem "Escrever o nome" marcado', () => {
    renderSetup({ questionTypes: ['match-pairs'] });
    for (const radio of within(attemptsGroup()).getAllByRole('radio')) expect(radio).toBeEnabled();
  });

  it('conjunto menor que o tamanho: a rodada usa o conjunto', () => {
    const oceania = catalog.filter((c) => c.region === 'Oceania').map((c) => c.code);
    renderSetup({ regions: ['Oceania'], excluded: oceania.slice(7) });
    expect(summary()).toHaveTextContent('7 bandeiras selecionadas Rodada de 7 perguntas');
  });

  it('só o número que muda pisca e quica, e nenhum ao abrir', async () => {
    const { user } = renderSetup();
    const animation = 'motion-safe:animate-count-change';
    const count = (n: string) => within(summary() as HTMLElement).getByText(n);
    expect(count('241')).not.toHaveClass(animation);
    expect(count('10')).not.toHaveClass(animation);

    await user.click(sizeRadio('5'));
    const five = count('5');
    expect(five).toHaveClass(animation);
    expect(count('241')).not.toHaveClass(animation);

    // Elemento novo a cada mudança: a animação recomeça, também ao voltar ao valor inicial.
    await user.click(sizeRadio('10'));
    expect(count('10')).toHaveClass(animation);
    expect(five).not.toBeInTheDocument();
  });

  it('"Infinita" aparece no lugar do número de perguntas', async () => {
    const { user, changes } = renderSetup({ regions: ['Oceania'] });
    await user.click(sizeRadio('Infinita'));
    expect(changes.at(-1)?.size).toBe('endless');
    expect(summary()).toHaveTextContent(/^26 bandeiras selecionadas Rodada infinita$/);
  });

  it('"Infinita" também precisa de 4 bandeiras', async () => {
    const { user, onStart } = renderSetup({ size: 'endless', regions: ['Antártida'] });
    expect(summary()).toHaveTextContent('Selecione pelo menos 4 bandeiras para começar');
    expect(startButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(startButton());
    expect(onStart).not.toHaveBeenCalled();
  });

  it('só a Antártida bloqueia "Começar" com a mensagem', async () => {
    const { user, onStart } = renderSetup();
    await onlyRegion(user, 'Antártida');
    expect(summary()).toHaveTextContent('Selecione pelo menos 4 bandeiras para começar');
    expect(startButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(startButton());
    expect(onStart).not.toHaveBeenCalled();
  });

  it('nenhum continente bloqueia "Começar" com a mesma mensagem', async () => {
    const { user, onStart } = renderSetup();
    await onlyRegion(user, 'Antártida');
    await user.click(chip('Antártida'));
    expect(summary()).toHaveTextContent('Selecione pelo menos 4 bandeiras para começar');
    expect(startButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(startButton());
    expect(onStart).not.toHaveBeenCalled();
    await toggleList(user);
    expect(screen.getByText(/^Escolher bandeiras/)).toHaveTextContent('(0 de 0)');
  });

  it('"Começar" chama onStart quando o conjunto é válido', async () => {
    const { user, onStart } = renderSetup();
    expect(startButton()).not.toHaveAttribute('aria-disabled');
    await user.click(startButton());
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('a lista começa fechada, sem nenhuma bandeira montada', () => {
    renderSetup();
    expect(listToggle()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('group', { name: 'Bandeiras' })).not.toBeInTheDocument();
    expect(document.querySelector('img')).toBeNull();
  });

  it('fechar e reabrir a lista mantém a busca e as exclusões', async () => {
    const { user } = renderSetup();
    await toggleList(user);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar bandeira' }), 'bra');
    await user.click(tile('Brasil'));
    await toggleList(user);
    expect(listToggle()).toHaveAttribute('aria-expanded', 'false');
    await toggleList(user);
    expect(listToggle()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('searchbox', { name: 'Buscar bandeira' })).toHaveValue('bra');
    expect(tile('Brasil')).not.toBeChecked();
  });

  it('acessibilidade: grupos rotulados e resumo anunciado', async () => {
    const { user } = renderSetup();
    await toggleList(user);
    expect(screen.getByRole('group', { name: 'Continentes' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Tamanho da rodada' })).toBeInTheDocument();
    expect(attemptsGroup()).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Bandeiras' })).toBeInTheDocument();
    expect(summary()).toHaveAttribute('aria-live', 'polite');
  });

  it('teclado: marca continente, liga a soberania, escolhe o tamanho e as tentativas e começa', async () => {
    const { user, onStart, changes } = renderSetup();
    chip('África').focus();
    await user.keyboard(' ');
    expect(changes.at(-1)?.regions).not.toContain('África');

    screen.getByRole('switch').focus();
    await user.keyboard(' ');
    expect(changes.at(-1)?.sovereignOnly).toBe(true);

    sizeRadio('10').focus();
    await user.keyboard('{ArrowRight}');
    expect(changes.at(-1)?.size).toBe(20);

    within(attemptsGroup()).getByRole('radio', { name: '3' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(changes.at(-1)?.maxAttempts).toBe('unlimited');

    startButton().focus();
    await user.keyboard('{Enter}');
    expect(onStart).toHaveBeenCalledOnce();
  });

  describe('dificuldade', () => {
    const easy: QuizSettings = { difficulty: 'easy', custom: null };
    const difficultyGroup = () => screen.getByRole('group', { name: 'Dificuldade' });
    const difficultyRadio = (name: string) =>
      within(difficultyGroup()).getByRole('radio', { name });
    const attempts = (name: string) => within(attemptsGroup()).getByRole('radio', { name });

    it('é o primeiro grupo da tela, com as quatro opções', () => {
      renderSetup({}, easy);
      expect(within(screen.getByRole('main')).getAllByRole('group')[0]).toBe(difficultyGroup());
      const labels = within(difficultyGroup())
        .getAllByRole('radio')
        .map((r) => r.closest('label')?.textContent);
      expect(labels).toEqual(['Fácil', 'Médio', 'Difícil', 'Customizado']);
      expect(difficultyRadio('Fácil')).toBeChecked();
    });

    it('cada nível muda as bandeiras, as contagens e as tentativas', async () => {
      const { user, changes } = renderSetup({}, easy);
      expect(summary()).toHaveTextContent('57 bandeiras selecionadas Rodada de 10 perguntas');
      expect(chip('Oceania')).toHaveAccessibleName(/\(2\)$/);
      expect(attempts('3')).toBeChecked();
      await user.click(difficultyRadio('Médio'));
      expect(summary()).toHaveTextContent('157 bandeiras selecionadas');
      expect(attempts('2')).toBeChecked();
      await user.click(difficultyRadio('Difícil'));
      expect(summary()).toHaveTextContent('241 bandeiras selecionadas');
      expect(chip('Oceania')).toHaveAccessibleName(/\(26\)$/);
      expect(attempts('1')).toBeChecked();
      expect(changes).toHaveLength(0);
    });

    it.each<[string, () => HTMLElement]>([
      ['tipo de pergunta', () => typeChip('Ligar os pares')],
      ['continente', () => chip('África')],
      ['soberania', () => screen.getByRole('switch')],
      ['tamanho', () => sizeRadio('20')],
      ['tentativas', () => attempts('1')],
    ])('editar %s muda para "Customizado" e anuncia', async (_, control) => {
      const { user } = renderSetup({}, easy);
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
      await user.click(control());
      expect(difficultyRadio('Customizado')).toBeChecked();
      expect(screen.getByRole('status')).toHaveTextContent('Dificuldade: Customizado');
    });

    it('excluir uma bandeira tira só ela do nível; buscar não muda a dificuldade', async () => {
      const { user } = renderSetup({}, easy);
      await toggleList(user);
      await user.type(screen.getByRole('searchbox', { name: 'Buscar bandeira' }), 'bra');
      expect(difficultyRadio('Fácil')).toBeChecked();
      await user.click(tile('Brasil'));
      expect(difficultyRadio('Customizado')).toBeChecked();
      expect(summary()).toHaveTextContent('56 bandeiras selecionadas');
    });

    it('um nível desfaz os ajustes, e "Customizado" os traz de volta', async () => {
      const { user } = renderSetup({ regions: ['Europa'], size: 5 });
      await user.click(difficultyRadio('Médio'));
      expect(sizeRadio('10')).toBeChecked();
      expect(chip('Ásia')).toBeChecked();
      await user.click(difficultyRadio('Customizado'));
      expect(sizeRadio('5')).toBeChecked();
      expect(chip('Ásia')).not.toBeChecked();
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
  });
});
