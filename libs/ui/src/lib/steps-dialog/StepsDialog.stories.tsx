import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../button/Button';
import { FlagImage } from '../flag-image/FlagImage';
import { StepsDialog } from './StepsDialog';

const steps = [
  { title: 'Escolha', description: 'Marque uma das opções da lista.' },
  {
    title: 'Confira',
    description:
      'Veja se está tudo certo antes de continuar. Esta etapa tem o texto mais longo e define a altura da janela em todas as outras.',
  },
  { title: 'Comece', description: 'Pronto, é só começar.' },
];

const meta: Meta<typeof StepsDialog> = {
  title: 'Componentes/StepsDialog',
  component: StepsDialog,
  args: { open: true, title: 'Como funciona', steps, onClose: fn() },
};
export default meta;
type Story = StoryObj<typeof StepsDialog>;

export const PrimeiraEtapa: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement).findByRole('dialog', { name: 'Como funciona' });
    await expect(within(dialog).getByRole('button', { name: 'Próximo' })).toHaveFocus();
  },
};

/** A janela não muda de tamanho entre as etapas. */
export const UltimaEtapa: Story = {
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement).findByRole('dialog');
    const height = dialog.offsetHeight;
    await userEvent.click(within(dialog).getByRole('button', { name: 'Próximo' }));
    await expect(dialog.offsetHeight).toBe(height);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Próximo' }));
    await expect(within(dialog).getByRole('button', { name: 'Entendi' })).toHaveFocus();
    await expect(dialog.offsetHeight).toBe(height);
  },
};

export const ComIlustracao: Story = {
  args: {
    steps: steps.map((step, i) => ({
      ...step,
      illustration: (
        <FlagImage
          src={`/flags/${['br', 'jp', 'fr'][i]}.svg`}
          alt=""
          size="md"
          className="mx-auto"
        />
      ),
    })),
  },
};

export const EtapaUnica: Story = { args: { steps: steps.slice(0, 1) } };

export const RotulosPersonalizados: Story = {
  args: { backLabel: 'Anterior', nextLabel: 'Seguinte', doneLabel: 'Concluir' },
};

export const SobreACapa: Story = { parameters: { surface: 'cover' } };

/** Ao fechar, o foco volta ao botão que abriu a janela. */
export const AbrirEFechar: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Ajuda</Button>
        <StepsDialog {...args} open={open} onClose={() => setOpen(false)} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'Ajuda' });
    await userEvent.click(opener);
    await userEvent.click(await canvas.findByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(opener).toHaveFocus();
  },
};
