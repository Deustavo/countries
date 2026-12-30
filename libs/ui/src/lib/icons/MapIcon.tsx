import { cx } from '../cx';

/** Ícone decorativo de mapa dobrado com um marcador. */
export function MapIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('size-6 shrink-0', className)}
    >
      <path d="M7.5 7.6 3 9.5v11l6-2.5 6 2.5 6-2.5V7l-4.5 1.9M9 13.5V18M15 13.5v7" />
      <path d="M12 13.5s4.5-3.9 4.5-7a4.5 4.5 0 0 0-9 0c0 3.1 4.5 7 4.5 7z" />
      <circle cx="12" cy="6.5" r="1.25" />
    </svg>
  );
}
