import { cx } from '../cx';

/** Ícone de fechar decorativo; o controle que o usa precisa de nome acessível. */
export function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={cx('size-6 shrink-0', className)}
    >
      <path d="M5 5l14 14M19 5 5 19" />
    </svg>
  );
}
