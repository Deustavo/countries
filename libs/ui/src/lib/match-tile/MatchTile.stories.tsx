import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { MatchTile } from './MatchTile';

const meta: Meta<typeof MatchTile> = {
  title: 'Componentes/MatchTile',
  component: MatchTile,
  args: { label: 'Quênia', shortcut: 5 },
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
  argTypes: {
    state: { control: 'select', options: ['idle', 'selected', 'matched', 'wrong'] },
  },
};
export default meta;
type Story = StoryObj<typeof MatchTile>;

const image = { label: 'Bandeira 1', imageSrc: '/flags/ke.svg', shortcut: 1 };

export const Idle: Story = { args: { state: 'idle' } };
export const Selected: Story = { args: { state: 'selected' } };
export const Matched: Story = { args: { state: 'matched', badge: 'A' } };
export const Wrong: Story = { args: { state: 'wrong' } };
export const ImagemIdle: Story = { args: { ...image, state: 'idle' } };
export const ImagemSelected: Story = { args: { ...image, state: 'selected' } };
export const ImagemMatched: Story = { args: { ...image, state: 'matched', badge: 'A' } };
export const ImagemWrong: Story = { args: { ...image, state: 'wrong' } };

/** Coluna de um celular de 320 px: a sigla cabe na bandeira e não muda o tamanho do bloco. */
export const ImagemComSigla: Story = {
  decorators: [(Story) => <div className="w-[130px]">{Story()}</div>],
  render: () => (
    <div className="grid gap-2">
      <MatchTile
        label="Bandeira 1, da Europa"
        imageSrc="/flags/ro.svg"
        imageTag={{ text: 'EU', tooltip: 'Continente: Europa' }}
        shortcut={1}
      />
      <MatchTile label="Bandeira 2" imageSrc="/flags/br.svg" shortcut={2} />
      <MatchTile
        label="Chade, da África"
        imageSrc="/flags/td.svg"
        imageTag={{ text: 'AF', tooltip: 'Continente: África' }}
        state="matched"
        badge="A"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tiles = within(canvasElement).getAllByRole('button');
    for (const tile of tiles) await expect(tile.offsetHeight).toBe(tiles[0].offsetHeight);
    for (const tag of canvasElement.querySelectorAll('[data-image-tag]')) {
      const inner = tag.getBoundingClientRect();
      const outer = tag.closest('.relative')?.getBoundingClientRect() ?? inner;
      await expect(inner.left).toBeGreaterThan(outer.left);
      await expect(inner.right).toBeLessThan(outer.right);
    }
  },
};

/** O maior nome do catálogo na coluna de um celular de 320 px: quebra sem vazar. */
export const NomeLongo: Story = {
  decorators: [(Story) => <div className="w-[130px]">{Story()}</div>],
  render: () => (
    <div className="grid gap-2">
      <MatchTile label="Ilhas Geórgia do Sul e Sandwich do Sul" shortcut={5} />
      <MatchTile label="Ilhas Geórgia do Sul e Sandwich do Sul" state="matched" badge="B" />
      <MatchTile label="República Democrática do Congo" state="wrong" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tiles = within(canvasElement).getAllByRole('button');
    for (const tile of tiles) await expect(tile.scrollWidth).toBeLessThanOrEqual(tile.clientWidth);
    await expect(tiles[1].offsetHeight).toBe(tiles[0].offsetHeight);
  },
};
