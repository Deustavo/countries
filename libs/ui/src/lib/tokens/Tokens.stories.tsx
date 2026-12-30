import type { Meta, StoryObj } from '@storybook/react-vite';

const colors = [
  ['Neutros', ['ink', 'muted', 'line', 'line-strong', 'surface', 'canvas']],
  ['Marca', ['brand', 'brand-strong', 'on-brand', 'brand-soft', 'brand-ink', 'brand-edge']],
  ['Sucesso', ['success', 'success-strong', 'success-soft', 'success-ink', 'success-edge']],
  ['Erro', ['danger', 'danger-strong', 'danger-soft', 'danger-ink', 'danger-edge']],
] as const;

const paperColors = [
  ...colors,
  ['Só do papel', ['paper-a', 'paper-b', 'paper-c', 'guilloche-a', 'guilloche-b']],
] as const;

const keys = [
  ['brand-edge', 'bg-brand-strong text-on-brand [--key-edge:var(--color-brand-edge)]'],
  ['success-edge', 'bg-success-strong text-white [--key-edge:var(--color-success-edge)]'],
  ['danger-edge', 'bg-danger-strong text-white [--key-edge:var(--color-danger-edge)]'],
  ['ink', 'border border-ink bg-canvas text-ink [--key-edge:var(--color-ink)]'],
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

/** Cores, texto e botões como aparecem em uma superfície. */
function Surface({ title, paper = false }: { title: string; paper?: boolean }) {
  return (
    <section
      data-surface={paper ? 'paper' : undefined}
      className="flex flex-col gap-6 bg-surface p-6"
    >
      <h2 className="text-2xl font-bold">{title}</h2>
      {(paper ? paperColors : colors).map(([group, names]) => (
        <div key={group}>
          <h3 className="mb-3 text-lg font-bold">{group}</h3>
          <div className="flex flex-wrap gap-4">
            {names.map((n) => (
              <Swatch key={n} name={n} />
            ))}
          </div>
        </div>
      ))}

      <div>
        <h3 className="mb-3 text-lg font-bold">Texto sobre cor</h3>
        <div className="flex flex-wrap gap-4 font-bold">
          <div className="rounded-button bg-brand-strong px-6 py-3 text-on-brand">on-brand</div>
          <div className="rounded-button bg-success-strong px-6 py-3 text-white">sucesso</div>
          <div className="rounded-button bg-danger-strong px-6 py-3 text-white">erro</div>
          <div className="rounded-button bg-brand-soft px-6 py-3 text-brand-ink">brand-ink</div>
          <div className="rounded-button bg-success-soft px-6 py-3 text-success-ink">
            success-ink
          </div>
          <div className="rounded-button bg-danger-soft px-6 py-3 text-danger-ink">danger-ink</div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-bold">Tecla: face e base</h3>
        <div className="flex flex-wrap gap-4 font-bold">
          {keys.map(([name, classes]) => (
            <div
              key={name}
              className={`rounded-key px-6 py-3 shadow-[0_4px_0_var(--key-edge)] ${classes}`}
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Tokens() {
  return (
    <div className="flex flex-col">
      <Surface title="Capa" />
      <Surface title="Papel" paper />

      <div className="flex flex-col gap-8 p-6">
        <section>
          <h2 className="mb-3 text-2xl font-bold">Tipografia</h2>
          <p className="text-3xl font-bold">Título 3xl bold</p>
          <p className="text-xl font-bold">Subtítulo xl bold</p>
          <p className="text-base">Texto base — Qual é o país desta bandeira?</p>
          <p className="text-sm text-muted">Texto auxiliar sm muted</p>
          <p className="font-mono font-bold">MONO&lt;700&lt;&lt;FAIXA&lt;DE&lt;CODIGO</p>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold">Raio</h2>
          <div className="flex gap-4">
            <div className="rounded-button border border-line-strong px-6 py-3">button</div>
            <div className="rounded-key border border-line-strong px-6 py-3">key</div>
            <div className="rounded-card border border-line-strong px-6 py-3">card</div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-2xl font-bold">Animações</h2>
          <p className="mb-3 text-sm text-muted">
            Com movimento reduzido no sistema, as animações não rodam (variantes{' '}
            <code>motion-safe:</code>).
          </p>
          <div className="flex flex-wrap gap-4 font-bold">
            <div className="rounded-button border-2 border-success bg-success-soft px-6 py-3 text-success-ink motion-safe:animate-bounce-reveal motion-safe:[animation-iteration-count:infinite] motion-reduce:ring-4 motion-reduce:ring-success">
              bounce-reveal
            </div>
            <div className="rounded-button border-2 border-danger bg-danger-soft px-6 py-3 text-danger-ink motion-safe:animate-shake motion-safe:[animation-iteration-count:infinite]">
              shake
            </div>
            {/* aria-hidden: a opacidade muda durante a animação, e o axe mediria um contraste parcial. */}
            <div
              aria-hidden="true"
              className="rounded-button border-2 border-success bg-success-soft px-6 py-3 text-success-ink motion-safe:animate-stamp motion-safe:[animation-duration:1.5s] motion-safe:[animation-iteration-count:infinite]"
            >
              stamp
            </div>
            {/* aria-hidden: a cor muda durante a animação, e o axe mediria um contraste parcial. */}
            <div aria-hidden="true" className="px-6 py-3 text-ink">
              <span className="inline-block motion-safe:animate-count-change motion-safe:[animation-duration:1.5s] motion-safe:[animation-iteration-count:infinite]">
                count-change
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const meta: Meta<typeof Tokens> = {
  title: 'Fundamentos/Tokens',
  component: Tokens,
  parameters: { layout: 'fullscreen', surface: 'none' },
};
export default meta;

export const Todos: StoryObj<typeof Tokens> = {};
