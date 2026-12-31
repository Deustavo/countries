import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StepsDialog } from './StepsDialog';

const steps = [
  { title: 'Abrir', description: 'Abra a caixa.', illustration: <img src="/a.svg" alt="Caixa" /> },
  { title: 'Montar', description: 'Junte as peças.' },
  { title: 'Usar', description: 'Pronto para usar.' },
];

function setup(initiallyOpen = true) {
  const onClose = vi.fn();
  const element = (open: boolean) => (
    <StepsDialog open={open} title="Como funciona" steps={steps} onClose={onClose} />
  );
  const { rerender } = render(element(initiallyOpen));
  return {
    user: userEvent.setup(),
    onClose,
    setOpen: (open: boolean) => rerender(element(open)),
  };
}

const dialog = () => screen.queryByRole('dialog');
const button = (name: string) => screen.getByRole('button', { name });
const stepTitle = () => screen.getByRole('heading', { level: 3 });

describe('StepsDialog', () => {
  it('fechada, não aparece; aberta, tem nome, a primeira etapa e o foco em avançar', () => {
    const { setOpen } = setup(false);
    expect(dialog()).not.toBeInTheDocument();
    setOpen(true);
    expect(dialog()).toHaveAccessibleName('Como funciona');
    expect(dialog()).toHaveAccessibleDescription('Etapa 1 de 3 Abrir Abra a caixa.');
    expect(button('Próximo')).toHaveFocus();
  });

  it('avança e volta, com "Voltar" indisponível na primeira etapa', async () => {
    const { user } = setup();
    expect(button('Voltar')).toHaveAttribute('aria-disabled', 'true');
    await user.click(button('Voltar'));
    expect(stepTitle()).toHaveTextContent('Abrir');

    await user.click(button('Próximo'));
    expect(stepTitle()).toHaveTextContent('Montar');
    expect(button('Voltar')).not.toHaveAttribute('aria-disabled');

    await user.click(button('Voltar'));
    expect(stepTitle()).toHaveTextContent('Abrir');
    expect(button('Voltar')).toHaveFocus();
  });

  it('só a última etapa troca "Próximo" por "Entendi", que fecha', async () => {
    const { user, onClose } = setup();
    await user.click(button('Próximo'));
    await user.click(button('Próximo'));
    expect(stepTitle()).toHaveTextContent('Usar');
    expect(screen.queryByRole('button', { name: 'Próximo' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.click(button('Entendi'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('o "×" e o Esc fecham', async () => {
    const { user, onClose } = setup();
    await user.click(button('Fechar'));
    expect(onClose).toHaveBeenCalledTimes(1);
    // `false`: o navegador não fecha a janela por conta própria; quem fecha é `open`.
    expect(fireEvent(dialog() as Element, new Event('cancel', { cancelable: true }))).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(2);
    screen.getByRole<HTMLDialogElement>('dialog').close();
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('ignora o aviso atrasado de um fechamento anterior', () => {
    const { onClose } = setup();
    fireEvent(dialog() as Element, new Event('close'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('fechar por `open` não chama `onClose`, e reabrir volta à primeira etapa', async () => {
    const { user, onClose, setOpen } = setup();
    await user.click(button('Próximo'));
    setOpen(false);
    expect(dialog()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    setOpen(true);
    expect(stepTitle()).toHaveTextContent('Abrir');
  });

  it('a ilustração é decorativa', () => {
    setup();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
