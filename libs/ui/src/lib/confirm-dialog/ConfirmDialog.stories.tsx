import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../button/Button';
import { ConfirmDialog } from './ConfirmDialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Componentes/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: true,
    title: 'Abandonar a rodada?',
    message: 'O progresso desta rodada será perdido.',
    confirmLabel: 'Abandonar rodada',
    onConfirm: fn(),
    onCancel: fn(),
  },
};
export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const Aberto: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement).findByRole('alertdialog', {
      name: 'Abandonar a rodada?',
    });
    await expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toHaveFocus();
  },
};

export const SobreACapa: Story = { parameters: { surface: 'cover' } };

export const RotuloPersonalizado: Story = { args: { cancelLabel: 'Continuar jogando' } };

/** Ao cancelar, o foco volta ao botão que abriu a janela. */
export const AbrirECancelar: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Sair</Button>
        <ConfirmDialog {...args} open={open} onCancel={() => setOpen(false)} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'Sair' });
    await userEvent.click(opener);
    await userEvent.click(await canvas.findByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(canvas.queryByRole('alertdialog')).not.toBeInTheDocument());
    await expect(opener).toHaveFocus();
  },
};
