import { cx } from '../cx';
import { CheckIcon } from '../icons/CheckIcon';
import { choiceKeyClasses } from '../key';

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
 * Tem a forma de uma tecla: marcado, fica afundado, muda de cor e mostra um visto no lugar da
 * caixa vazia.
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
        choiceKeyClasses({ checked, disabled }),
        'inline-flex min-h-11.5 items-center gap-2 px-3.5 py-2',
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
        <span aria-hidden="true" className="size-4 shrink-0 rounded-xs border border-ink" />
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
