import { cx } from '../cx';

export type OpponentProgressProps = {
  /** Item em que o outro está, a partir de 1. */
  position: number;
  total: number;
  /** `done`: já terminou. `offline`: está sem conexão. */
  status?: 'playing' | 'done' | 'offline';
  label?: string;
  className?: string;
};

/** Em que ponto o adversário está. Não é uma região viva: as mudanças não interrompem a leitura. */
export function OpponentProgress({
  position,
  total,
  status = 'playing',
  label = 'Adversário',
  className,
}: OpponentProgressProps) {
  const text = {
    playing: `${position} de ${total}`,
    done: 'terminou',
    offline: 'sem conexão',
  }[status];
  const spoken = {
    playing: `${label} na pergunta ${position} de ${total}`,
    done: `${label} terminou`,
    offline: `${label} sem conexão, na pergunta ${position} de ${total}`,
  }[status];
  const done = status === 'done' ? total : position - 1;

  return (
    <div data-status={status} className={cx('min-w-0 text-sm leading-tight', className)}>
      <p className="sr-only">{spoken}</p>
      <div aria-hidden="true">
        <p className="truncate tabular-nums">
          {label}: <span className="font-bold">{text}</span>
        </p>
        <div
          className={cx(
            'mt-1 h-1.5 overflow-hidden rounded-full border border-line-strong bg-canvas',
            status === 'offline' && 'border-dashed',
          )}
        >
          <div
            className="h-full bg-ink transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
