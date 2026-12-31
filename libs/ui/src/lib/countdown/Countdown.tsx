import { cx } from '../cx';

export type CountdownProps = {
  /** Segundos inteiros que faltam. */
  seconds: number;
  /** A partir de quantos segundos o tempo está no fim. */
  urgentFrom?: number;
  /** Segundos em que o leitor de tela avisa quanto falta. */
  announceAt?: readonly number[];
  className?: string;
};

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

function spoken(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const parts = [
    minutes > 0 && plural(minutes, 'minuto'),
    (rest > 0 || minutes === 0) && plural(rest, 'segundo'),
  ];
  return parts.filter(Boolean).join(' e ');
}

/**
 * Tempo que falta, em `m:ss`. No fim, ganha fundo cheio e moldura grossa, e não só outra cor. O leitor de
 * tela só é avisado nos marcos de `announceAt`.
 */
export function Countdown({
  seconds,
  urgentFrom = 10,
  announceAt = [60, 30, 10],
  className,
}: CountdownProps) {
  const left = Math.max(0, Math.floor(seconds));
  const urgent = left <= urgentFrom;
  // O último marco já alcançado: o texto só muda, e só é lido, ao passar por um deles.
  const milestone = announceAt.filter((m) => m >= left).sort((a, b) => a - b)[0];

  return (
    <div className={cx('shrink-0', className)}>
      <p
        role="timer"
        aria-label={`Tempo restante: ${spoken(left)}`}
        data-urgent={urgent || undefined}
        className={cx(
          'min-w-16 rounded-button px-2 py-1 text-center text-xl leading-none font-bold tabular-nums',
          urgent
            ? 'border-2 border-danger-strong bg-danger-strong text-white'
            : 'border-2 border-line-strong bg-canvas text-ink',
        )}
      >
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </p>
      <p role="status" className="sr-only">
        {milestone !== undefined && `Tempo restante: ${spoken(milestone)}`}
      </p>
    </div>
  );
}
