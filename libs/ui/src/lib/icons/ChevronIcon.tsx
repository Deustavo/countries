import { cx } from '../cx';

/** Seta decorativa para baixo (uso interno); gire com `rotate-180` para apontar para cima. */
export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('size-6 shrink-0', className)}
    >
      <path d="M5 9l7 7 7-7" />
    </svg>
  );
}
