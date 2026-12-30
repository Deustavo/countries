import { cx } from '../cx';
import { CheckIcon } from '../icons/CheckIcon';

export type ToggleChipProps = {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  /** Número exibido ao lado do rótulo (ex.: quantos itens a opção traz). */
  count?: number;
  disabled?: boolean;
  className?: string;
};

/**
 * Chip de seleção múltipla: um checkbox nativo visualmente oculto com rótulo.
 * Marcado, mostra um visto e muda de borda, além da cor.
 */
export function ToggleChip({
  label,
  checked,
  onChange,
  count,
  disabled = false,
  className,
}: ToggleChipProps) {
  return (
    <label
      className={cx(
        'relative inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-base font-bold select-none',
        'transition-[transform,box-shadow,background-color] duration-100',
        'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
        checked
          ? 'border-brand bg-brand-soft text-brand-ink shadow-press-brand-soft'
          : 'border-line bg-surface text-ink shadow-press',
        disabled
          ? 'cursor-not-allowed opacity-50'
          : 'cursor-pointer hover:brightness-95 active:translate-y-1 active:shadow-none',
        className,
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      {checked ? (
        <CheckIcon />
      ) : (
        <span
          aria-hidden="true"
          className="size-4 shrink-0 rounded-full border-2 border-line-strong"
        />
      )}
      <span>{label}</span>
      {count !== undefined && (
        <>
          <span aria-hidden="true" className={checked ? 'text-brand-ink' : 'text-muted'}>
            · {count}
          </span>
          <span className="sr-only">{` (${count})`}</span>
        </>
      )}
    </label>
  );
}
