import { cx } from '../cx';

/** Ícone de visto decorativo (uso interno dos controles de seleção). */
export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('size-4 shrink-0', className)}
    >
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}
