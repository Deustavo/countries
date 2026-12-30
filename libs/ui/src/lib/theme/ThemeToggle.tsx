import { cx } from '../cx';

export type ThemeToggleProps = {
  /** Se o tema escuro está ligado. */
  dark: boolean;
  onChange?: (dark: boolean) => void;
  /** Nome acessível do controle. */
  label?: string;
  className?: string;
};

/**
 * Botão compacto que liga e desliga o tema escuro. O ícone é o mesmo nos dois estados:
 * o servidor não sabe o tema guardado, e um ícone que mudasse piscaria ao carregar.
 */
export function ThemeToggle({
  dark,
  onChange,
  label = 'Tema escuro',
  className,
}: ThemeToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
      title={label}
      onClick={() => onChange?.(!dark)}
      className={cx(
        'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-button',
        'text-ink transition-colors duration-100 hover:bg-brand-soft',
        'focus-visible:outline-4 focus-visible:outline-brand',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth={2} />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  );
}
