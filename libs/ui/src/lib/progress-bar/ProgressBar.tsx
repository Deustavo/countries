import { cx } from '../cx';

export type ProgressBarProps = {
  value: number;
  max: number;
  /** Acerto (`true`) ou erro de cada item já feito. Com até 10 itens, mostra uma marca por item. */
  results?: readonly boolean[];
  /** Índice do item atual, que ganha destaque enquanto não tiver resultado. Padrão: `value`. */
  current?: number;
  /** Nome acessível da barra. */
  label?: string;
  className?: string;
};

/** Acima disso as marcas ficariam pequenas demais, e entra a barra contínua. */
const MAX_MARKS = 10;

type Mark = 'correct' | 'wrong' | 'current' | 'pending';

// Cada estado tem uma forma própria, além da cor: cheia, listrada, contorno grosso, vazia.
const markClasses: Record<Mark, string> = {
  correct: 'border border-success bg-success',
  wrong:
    'border border-danger bg-[repeating-linear-gradient(135deg,var(--color-danger)_0_3px,var(--color-canvas)_3px_6px)]',
  current: 'border-[3px] border-ink bg-canvas',
  pending: 'border border-line-strong',
};

function markAt(index: number, current: number, results: readonly boolean[]): Mark {
  const result = results[index];
  if (result !== undefined) return result ? 'correct' : 'wrong';
  return index === current ? 'current' : 'pending';
}

/** Progresso em marcas, uma por item (com `results` e até 10 itens), ou em barra contínua. */
export function ProgressBar({
  value,
  max,
  results,
  current,
  label = 'Progresso',
  className,
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max);
  const percent = max > 0 ? (clamped / max) * 100 : 0;
  const marks = results && max <= MAX_MARKS ? results : undefined;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped} de ${max}`}
      className={cx(
        'w-full min-w-0',
        marks
          ? 'flex items-center gap-[3px] sm:gap-1.5'
          : 'h-3 overflow-hidden rounded-full border border-line-strong bg-canvas',
        className,
      )}
    >
      {marks ? (
        Array.from({ length: max }, (_, index) => {
          const mark = markAt(index, current ?? clamped, marks);
          return (
            <span
              key={index}
              data-mark={mark}
              className={cx(
                'aspect-square max-w-4.5 min-w-0 flex-1 rounded-full',
                markClasses[mark],
              )}
            />
          );
        })
      ) : (
        <div
          className="h-full bg-brand transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      )}
    </div>
  );
}
