import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../button/Button';
import { Disclosure } from './Disclosure';

const meta: Meta<typeof Disclosure> = {
  title: 'Componentes/Disclosure',
  component: Disclosure,
  decorators: [(Story) => <div className="max-w-xl">{Story()}</div>],
  args: { title: 'Mais opções', children: <p>Conteúdo da seção.</p> },
};
export default meta;
type Story = StoryObj<typeof Disclosure>;

export const Fechada: Story = {};

/** O contorno de foco dos controles junto à borda precisa caber na área que corta o conteúdo. */
export const Aberta: Story = {
  args: { defaultOpen: true, children: <Button fullWidth>Aplicar</Button> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: 'Aplicar' });
    await expect(button).toHaveFocus();

    const clip = button.closest('.overflow-hidden')?.getBoundingClientRect();
    if (!clip) throw new Error('área de corte não encontrada');
    const style = getComputedStyle(button);
    await expect(style.outlineStyle).toBe('solid');
    const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    const rect = button.getBoundingClientRect();
    await expect(rect.left - reach).toBeGreaterThanOrEqual(clip.left);
    await expect(rect.right + reach).toBeLessThanOrEqual(clip.right);
    await expect(rect.top - reach).toBeGreaterThanOrEqual(clip.top);
    await expect(rect.bottom + reach).toBeLessThanOrEqual(clip.bottom);
  },
};

export const ConteudoLongo: Story = {
  args: {
    defaultOpen: true,
    title: 'Um título comprido, que quebra em mais de uma linha em telas estreitas (12 de 40)',
    children: (
      <ul className="flex flex-col gap-3">
        {Array.from({ length: 40 }, (_, i) => (
          <li key={i}>Item {i + 1}</li>
        ))}
      </ul>
    ),
  },
};

/** Ao abrir, a página rola até o título ficar no topo da tela. */
export const RolaAoAbrir: Story = {
  args: { ...ConteudoLongo.args, defaultOpen: false, scrollOnOpen: true },
  decorators: [(Story) => <div className="pt-96">{Story()}</div>],
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('button');
    await userEvent.click(title);
    await waitFor(() => expect(title.getBoundingClientRect().top).toBeLessThan(40), {
      timeout: 3000,
    });
    await expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  },
};

export const NaCapa: Story = { args: { defaultOpen: true }, parameters: { surface: 'cover' } };
