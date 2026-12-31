import { getCountries } from '@countries/countries';
import { customize } from '@countries/game-kit';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { activeConfig, globeCatalog, type MapSettings, selectDifficulty } from './config';
import { MapGlobeSetup } from './MapGlobeSetup';

const catalog = globeCatalog(getCountries());

function Controlled() {
  const [settings, setSettings] = useState<MapSettings>({ difficulty: 'easy', custom: null });
  return (
    <MapGlobeSetup
      catalog={catalog}
      config={activeConfig(settings, catalog)}
      onChange={(config) => setSettings(customize(config))}
      difficulty={settings.difficulty}
      onDifficultyChange={(d) => setSettings(selectDifficulty(settings, d, catalog))}
      onStart={() => undefined}
    />
  );
}

const radio = (group: string, name: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('radio', { name });
const openAdvanced = () =>
  userEvent.click(screen.getByRole('button', { name: 'Configurações avançadas' }));
const pool = () => screen.getByText(/países selecionados/);

describe('MapGlobeSetup', { timeout: 30_000 }, () => {
  it('mostra as opções na ordem', async () => {
    render(<Controlled />);
    await openAdvanced();
    const labels = [
      screen.getByRole('group', { name: 'Dificuldade' }),
      screen.getByRole('group', { name: 'Mostrar na pergunta' }),
      screen.getByRole('group', { name: 'Tamanho da rodada' }),
      screen.getByRole('button', { name: 'Configurações avançadas' }),
      screen.getByRole('group', { name: 'Continentes' }),
      screen.getByRole('switch', { name: 'Só países soberanos' }),
      screen.getByRole('group', { name: 'Tentativas por pergunta' }),
      screen.getByRole('button', { name: 'Escolher países (57 de 237)' }),
    ];
    for (let i = 1; i < labels.length; i++)
      expect(labels[i - 1].compareDocumentPosition(labels[i])).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    expect(radio('Mostrar na pergunta', 'Bandeira e nome')).toBeChecked();
  });

  it('cada nível muda o conjunto e as tentativas', async () => {
    render(<Controlled />);
    await openAdvanced();
    for (const [level, size, attempts] of [
      ['Médio', '154', '2'],
      ['Difícil', '237', '1'],
      ['Fácil', '57', '3'],
    ]) {
      await userEvent.click(radio('Dificuldade', level));
      expect(pool()).toHaveTextContent(`${size} países selecionados`);
      expect(radio('Tentativas por pergunta', attempts)).toBeChecked();
    }
  });

  it('escolher "Só a bandeira" vira "Customizado", sem mudar o resto', async () => {
    render(<Controlled />);
    await openAdvanced();
    await userEvent.click(radio('Mostrar na pergunta', 'Só a bandeira'));
    expect(radio('Dificuldade', 'Customizado')).toBeChecked();
    expect(pool()).toHaveTextContent('57 países selecionados');
    expect(radio('Tentativas por pergunta', '3')).toBeChecked();
  });

  it('as nações do Reino Unido não aparecem na lista', async () => {
    render(<Controlled />);
    await openAdvanced();
    await userEvent.click(screen.getByRole('button', { name: /^Escolher países/ }));
    await userEvent.type(screen.getByRole('searchbox'), 'Escócia');
    expect(screen.getByText('Nenhum país encontrado.')).toBeInTheDocument();
  });
});
