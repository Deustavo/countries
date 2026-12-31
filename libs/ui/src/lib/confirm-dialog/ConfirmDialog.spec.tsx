import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

function setup(props: Partial<ConfirmDialogProps> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const element = (open: boolean) => (
    <ConfirmDialog
      title="Apagar?"
      message="Não dá para desfazer."
      confirmLabel="Apagar"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
      open={open}
    />
  );
  const { rerender } = render(element(props.open ?? true));
  return { onConfirm, onCancel, setOpen: (open: boolean) => rerender(element(open)) };
}

const dialog = () => screen.queryByRole('alertdialog');

describe('ConfirmDialog', () => {
  it('fechado, não aparece; aberto, tem nome e descrição', () => {
    const { setOpen } = setup({ open: false });
    expect(dialog()).not.toBeInTheDocument();
    setOpen(true);
    expect(dialog()).toHaveAccessibleName('Apagar?');
    expect(dialog()).toHaveAccessibleDescription('Não dá para desfazer.');
  });

  it('cada botão chama só o seu callback', async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect([onCancel.mock.calls.length, onConfirm.mock.calls.length]).toEqual([1, 0]);
    await user.click(screen.getByRole('button', { name: 'Apagar' }));
    expect([onCancel.mock.calls.length, onConfirm.mock.calls.length]).toEqual([1, 1]);
  });

  it('com Esc, cancela e deixa `open` fechar', () => {
    const { onCancel } = setup();
    // `false`: o navegador não fecha a janela por conta própria.
    expect(fireEvent(dialog() as Element, new Event('cancel', { cancelable: true }))).toBe(false);
    expect(onCancel).toHaveBeenCalledOnce();
    expect(dialog()).toBeInTheDocument();
  });

  it('fechada pelo navegador, cancela', () => {
    const { onCancel } = setup();
    screen.getByRole<HTMLDialogElement>('alertdialog').close();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('ignora o aviso atrasado de um fechamento anterior', () => {
    const { onCancel } = setup();
    fireEvent(dialog() as Element, new Event('close'));
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('fechar por `open` não conta como cancelar', () => {
    const { onCancel, setOpen } = setup();
    setOpen(false);
    expect(dialog()).not.toBeInTheDocument();
    expect(onCancel).not.toHaveBeenCalled();
  });
});
