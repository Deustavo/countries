import { getCountries } from '@countries/countries';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createLevels, customize, type GameSettings } from './difficulty';
import { DEFAULT_POOL_CONFIG, type PoolConfig } from './pool';
import { RoundSetup, type SetupWords } from './RoundSetup';

const catalog = getCountries();
type Config = PoolConfig & { color: string };
const defaults: Config = { ...DEFAULT_POOL_CONFIG, color: 'azul' };
const { activeConfig, selectDifficulty } = createLevels(defaults);
const countries: SetupWords = {
  one: 'país',
  many: 'países',
  gender: 'masculine',
  attempts: 'Tentativas por pergunta',
};

function renderSetup(initial: GameSettings<Config>, blockerMessage?: string) {
  const onStart = vi.fn();
  function Controlled() {
    const [settings, setSettings] = useState(initial);
    const config = activeConfig(settings, catalog);
    return (
      <RoundSetup
        catalog={catalog}
        config={config}
        onChange={(c) => setSettings(customize(c))}
        difficulty={settings.difficulty}
        onDifficultyChange={(d) => setSettings(selectDifficulty(settings, d, catalog))}
        onStart={onStart}
        words={countries}
        blockerMessage={blockerMessage}
      >
        {(update) => <button onClick={() => update({ color: 'verde' })}>{config.color}</button>}
      </RoundSetup>
    );
  }
  render(<Controlled />);
  return { user: userEvent.setup(), onStart };
}

const easy: GameSettings<Config> = { difficulty: 'easy', custom: null };
const advanced = () => screen.getByRole('button', { name: 'Configurações avançadas' });

describe('RoundSetup', { timeout: 30_000 }, () => {
  it('usa as palavras do jogo, com a concordância certa', async () => {
    const { user } = renderSetup(easy);
    expect(screen.getByText(/países selecionados/)).toBeInTheDocument();
    await user.click(advanced());
    expect(screen.getByRole('group', { name: 'Tentativas por pergunta' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Escolher países (57 de 241)' }));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar país' }), 'xyz');
    expect(screen.getByText('Nenhum país encontrado.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Incluir todos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Excluir todos' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Países' })).toBeInTheDocument();
  });

  it('os controles do jogo vêm depois da dificuldade e também viram "Customizado"', async () => {
    const { user } = renderSetup(easy);
    const own = screen.getByRole('button', { name: 'azul' });
    const difficulty = screen.getByRole('group', { name: 'Dificuldade' });
    const size = screen.getByRole('group', { name: 'Tamanho da rodada' });
    expect(difficulty.compareDocumentPosition(own)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(own.compareDocumentPosition(size)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    await user.click(own);
    expect(screen.getByRole('button', { name: 'verde' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Customizado' })).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('Dificuldade: Customizado');
  });

  it('as avançadas começam fechadas e, abertas, vêm depois das básicas, na ordem', async () => {
    const { user } = renderSetup(easy);
    expect(advanced()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('group', { name: 'Continentes' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    await user.click(advanced());
    expect(screen.getByRole('radio', { name: 'Fácil' })).toBeChecked();
    const inOrder = [
      screen.getByRole('group', { name: 'Tamanho da rodada' }),
      advanced(),
      screen.getByRole('group', { name: 'Continentes' }),
      screen.getByRole('switch', { name: 'Só países soberanos' }),
      screen.getByRole('group', { name: 'Tentativas por pergunta' }),
      screen.getByRole('button', { name: /^Escolher países/ }),
    ];
    for (let i = 1; i < inOrder.length; i++)
      expect(inOrder[i - 1].compareDocumentPosition(inOrder[i])).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
  });

  it('com países de menos ao abrir, as avançadas já vêm abertas e não fecham sozinhas', async () => {
    const { user } = renderSetup(customize({ ...defaults, regions: ['Antártida'] }));
    expect(advanced()).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('checkbox', { name: /^Europa/ }));
    expect(screen.getByText(/países selecionados/)).toBeInTheDocument();
    expect(advanced()).toHaveAttribute('aria-expanded', 'true');
  });

  it('a falta de países é avisada antes do motivo do jogo', async () => {
    const few = customize({ ...defaults, regions: ['Antártida'] });
    const { user, onStart } = renderSetup(few, 'Falta outra coisa');
    expect(screen.getByText('Selecione pelo menos 4 países para começar')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: /^Europa/ }));
    expect(screen.getByText('Falta outra coisa')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Começar' }));
    expect(onStart).not.toHaveBeenCalled();
  });
});
