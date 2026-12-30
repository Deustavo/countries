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
 * Marcado, mostra um visto no lugar da caixa vazia, além de mudar de cor.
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
        'relative inline-flex min-h-11.5 items-center gap-2 rounded-button border px-3.5 py-2 text-base font-semibold select-none',
        'transition-[background-color,border-color,filter] duration-100',
        'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
        checked
          ? 'border-brand-strong bg-brand-strong text-on-brand'
          : 'border-line-strong bg-canvas text-ink',
        disabled
          ? 'cursor-not-allowed opacity-50'
          : cx(
              'cursor-pointer active:brightness-90',
              checked ? 'hover:brightness-110' : 'hover:border-brand',
            ),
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
        <span aria-hidden="true" className="size-4 shrink-0 rounded-xs border border-line-strong" />
      )}
      <span>{label}</span>
      {count !== undefined && (
        <>
          <span aria-hidden="true" className={cx('text-sm', !checked && 'text-muted')}>
            {count}
          </span>
          <span className="sr-only">{` (${count})`}</span>
        </>
      )}
    </label>
  );
}
