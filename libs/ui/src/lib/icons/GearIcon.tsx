import { cx } from '../cx';

/** Ícone de engrenagem decorativo; o controle que o usa precisa de nome acessível. */
export function GearIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      className={cx('size-6 shrink-0', className)}
    >
      <path d="M10.2 4.8 10.5 2.1h3l.3 2.7 2 .9L17.9 4 20 6.1l-1.7 2.1.9 2 2.7.3v3l-2.7.3-.9 2 1.7 2.1-2.1 2.1-2.1-1.7-2 .9-.3 2.7h-3l-.3-2.7-2-.9L6.1 20 4 17.9l1.7-2.1-.9-2-2.7-.3v-3l2.7-.3.9-2L4 6.1 6.1 4l2.1 1.7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
