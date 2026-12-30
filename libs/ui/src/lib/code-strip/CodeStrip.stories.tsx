import type { Meta, StoryObj } from '@storybook/react-vite';
import { CodeStrip } from './CodeStrip';

const meta: Meta<typeof CodeStrip> = {
  title: 'Componentes/CodeStrip',
  component: CodeStrip,
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof CodeStrip>;

export const TextoCurto: Story = { args: { text: 'P Bandeiras' } };
export const Estreita: Story = {
  args: { text: 'P Bandeiras  Pergunta 4 de 10' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
};
