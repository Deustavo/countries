import { cx } from '../cx';

export type ProgressBarProps = {
  value: number;
  max: number;
  /** Nome acessível da barra. */
  label?: string;
  className?: string;
};

export function ProgressBar({ value, max, label = 'Progresso', className }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max);
  const percent = max > 0 ? (clamped / max) * 100 : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped} de ${max}`}
      className={cx('h-4 w-full overflow-hidden rounded-full bg-line', className)}
    >
      <div
        className="relative h-full rounded-full bg-success transition-[width] duration-500 ease-out motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      >
        {/* brilho no topo da barra */}
        <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/30" />
      </div>
    </div>
  );
}
