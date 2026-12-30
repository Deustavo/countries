import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { expect, waitFor } from 'storybook/test';
import { Paper } from '../paper/Paper';
import { ScrollHint } from './ScrollHint';

/** Folha com itens e um rodapé fixo, como a configuração de um jogo. */
function Sheet({ items }: { items: number }) {
  const firstRef = useRef<HTMLHeadingElement>(null);
  const lastRef = useRef<HTMLParagraphElement>(null);
  return (
    <Paper className="mx-auto max-w-xl">
      <ScrollHint edge="top" targetRef={firstRef} />
      <div className="flex flex-col gap-4 p-6">
        <h2 ref={firstRef} className="text-2xl font-bold">
          Opções
        </h2>
        {Array.from({ length: items }, (_, i) => (
          <p key={i} className="rounded-button border border-line-strong bg-canvas p-3">
            Item {i + 1}
          </p>
        ))}
        <p ref={lastRef}>Fim da lista</p>
      </div>
      <div className="sticky bottom-0 rounded-b-card border-t border-line bg-canvas p-6">
        <ScrollHint edge="bottom" targetRef={lastRef} />
        Rodapé fixo
      </div>
    </Paper>
  );
}

const meta: Meta<typeof Sheet> = {
  title: 'Componentes/ScrollHint',
  component: Sheet,
  parameters: { surface: 'none', layout: 'fullscreen' },
  decorators: [(Story) => <div className="p-7">{Story()}</div>],
  args: { items: 40 },
};
export default meta;
type Story = StoryObj<typeof Sheet>;

const expectHints = (root: HTMLElement, expected: { top: boolean; bottom: boolean }) =>
  waitFor(async () => {
    for (const edge of ['top', 'bottom'] as const) {
      await expect(root.querySelector(`[data-scroll-hint="${edge}"]`)).toHaveAttribute(
        'data-visible',
        String(expected[edge]),
      );
    }
  });

export const MaisAbaixo: Story = {
  play: async ({ canvasElement }) => {
    window.scrollTo(0, 0);
    await expectHints(canvasElement, { top: false, bottom: true });
  },
};

export const AcimaEAbaixo: Story = {
  play: async ({ canvasElement }) => {
    window.scrollTo(0, 400);
    await expectHints(canvasElement, { top: true, bottom: true });
  },
};

export const MaisAcima: Story = {
  play: async ({ canvasElement }) => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    await expectHints(canvasElement, { top: true, bottom: false });
  },
};

export const SemRolagem: Story = {
  args: { items: 1 },
  play: async ({ canvasElement }) => {
    await expectHints(canvasElement, { top: false, bottom: false });
  },
};
