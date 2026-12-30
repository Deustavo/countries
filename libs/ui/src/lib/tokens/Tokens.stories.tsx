import type { Meta, StoryObj } from '@storybook/react-vite';

const colors = [
  ['Neutros', ['ink', 'muted', 'line', 'line-strong', 'surface', 'canvas']],
  ['Marca', ['brand', 'brand-strong', 'brand-shadow', 'brand-soft', 'brand-ink']],
  ['Sucesso', ['success', 'success-strong', 'success-shadow', 'success-soft', 'success-ink']],
  ['Erro', ['danger', 'danger-strong', 'danger-shadow', 'danger-soft', 'danger-ink']],
] as const;

function Swatch({ name }: { name: string }) {
  return (
    <div className="flex w-28 flex-col gap-1">
      <div
        className="h-14 rounded-card border border-line"
        style={{ background: `var(--color-${name})` }}
      />
      <code className="text-xs text-muted">{name}</code>
    </div>
  );
}

function Tokens() {
  return (
    <div className="flex flex-col gap-8 p-6">
      {colors.map(([group, names]) => (
        <section key={group}>
          <h2 className="mb-3 text-lg font-extrabold">{group}</h2>
          <div className="flex flex-wrap gap-4">
            {names.map((n) => (
              <Swatch key={n} name={n} />
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Tipografia</h2>
        <p className="text-3xl font-extrabold">Título 3xl extrabold</p>
        <p className="text-xl font-bold">Subtítulo xl bold</p>
        <p className="text-base">Texto base — Qual é o país desta bandeira?</p>
        <p className="text-sm text-muted">Texto auxiliar sm muted</p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Raio e sombra "3D"</h2>
        <div className="flex gap-4">
          <div className="rounded-button border-2 border-line bg-surface px-6 py-3 font-bold shadow-press">
            neutra
          </div>
          <div className="rounded-button bg-brand-strong px-6 py-3 font-bold text-white shadow-press-brand">
            marca
          </div>
          <div className="rounded-button bg-success-strong px-6 py-3 font-bold text-white shadow-press-success">
            sucesso
          </div>
          <div className="rounded-button bg-danger-strong px-6 py-3 font-bold text-white shadow-press-danger">
            erro
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Animações</h2>
        <p className="mb-3 text-sm text-muted">
          Com movimento reduzido no sistema, as animações não rodam (variantes{' '}
          <code>motion-safe:</code>).
        </p>
        <div className="flex gap-4">
          <div className="rounded-button border-2 border-success bg-success-soft px-6 py-3 font-bold text-success-ink motion-safe:animate-bounce-reveal motion-safe:[animation-iteration-count:infinite] motion-reduce:ring-4 motion-reduce:ring-success">
            bounce-reveal
          </div>
          <div className="rounded-button border-2 border-danger bg-danger-soft px-6 py-3 font-bold text-danger-ink motion-safe:animate-shake motion-safe:[animation-iteration-count:infinite]">
            shake
          </div>
        </div>
      </section>
    </div>
  );
}

const meta: Meta<typeof Tokens> = {
  title: 'Fundamentos/Tokens',
  component: Tokens,
  parameters: { layout: 'fullscreen' },
};
export default meta;

export const Todos: StoryObj<typeof Tokens> = {};
