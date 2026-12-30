import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MatchTile, type MatchTileState } from './MatchTile';

describe('MatchTile', () => {
  it('com texto, é um botão não pressionado e chama onSelect', async () => {
    const onSelect = vi.fn();
    render(<MatchTile label="Quênia" shortcut={5} onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: 'Quênia' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAttribute('aria-keyshortcuts', '5');
    expect(screen.getByText('5').closest('[aria-hidden="true"]')).not.toBeNull();
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it.each<[MatchTileState, string]>([
    ['idle', 'attached'],
    ['selected', 'detached'],
    ['matched', 'detached'],
    ['wrong', 'attached'],
  ])('no estado %s o canhoto fica %s', (state, stub) => {
    const { container } = render(<MatchTile label="Quênia" state={state} badge="A" shortcut={5} />);
    expect(container.querySelector('[data-ticket-stub]')).toHaveAttribute('data-ticket-stub', stub);
  });

  it('com imagem, o rótulo é só o nome acessível', () => {
    render(<MatchTile label="Bandeira 1" imageSrc="/flags/ke.svg" />);
    expect(screen.getByRole('button', { name: 'Bandeira 1' })).toBeInTheDocument();
    expect(screen.queryByText('Bandeira 1')).not.toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', '/flags/ke.svg');
  });

  it('mostra a sigla sobre a imagem, fora do nome acessível', () => {
    render(
      <MatchTile
        label="Bandeira 1, da Europa"
        imageSrc="/flags/ro.svg"
        imageTag={{ text: 'EU', tooltip: 'Continente: Europa' }}
      />,
    );
    expect(screen.getByText('EU')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAccessibleName('Bandeira 1, da Europa');
  });

  it('selecionado fica pressionado e ainda pode ser acionado', async () => {
    const onSelect = vi.fn();
    render(<MatchTile label="Quênia" state="selected" onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: 'Quênia', pressed: true });
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('ligado mostra a letra do par no lugar do atalho e ignora cliques', async () => {
    const onSelect = vi.fn();
    render(<MatchTile label="Quênia" state="matched" badge="A" shortcut={5} onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /^Quênia\s*\(par A\)$/ });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toHaveAttribute('aria-pressed');
    expect(screen.getByText('A')).toBeVisible();
    expect(screen.queryByText('5')).not.toBeInTheDocument();
    await userEvent.click(button);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('errado avisa em texto, treme só se o movimento é permitido e pode ser escolhido', async () => {
    const onSelect = vi.fn();
    render(<MatchTile label="Gana" state="wrong" shortcut={6} onSelect={onSelect} />);
    const button = screen.getByRole('button', { name: /^Gana\s*\(par errado\)$/ });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveAttribute('aria-disabled');
    expect(button).toHaveClass(
      '[--ticket-fill:var(--color-danger-soft)]',
      'motion-safe:animate-shake',
    );
    expect(screen.getByText('✕').closest('[aria-hidden="true"]')).not.toBeNull();
    await userEvent.click(button);
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
