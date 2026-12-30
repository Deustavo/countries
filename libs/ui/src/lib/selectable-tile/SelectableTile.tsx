import { cx } from '../cx';
import { CheckIcon } from '../icons/CheckIcon';

export type SelectableTileProps = {
  label: string;
  /** Imagem decorativa: o rótulo já identifica o item. */
  imageSrc: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
};

/**
 * Bloco selecionável com imagem e rótulo: um checkbox nativo visualmente oculto.
 * Marcado, mostra um visto e borda de destaque; desmarcado, a imagem fica esmaecida.
 */
export function SelectableTile({
  label,
  imageSrc,
  checked,
  onChange,
  className,
}: SelectableTileProps) {
  return (
    <label
      className={cx(
        'relative flex cursor-pointer flex-col items-center gap-2 rounded-card border-2 p-3 text-center select-none',
        'transition-[transform,box-shadow,background-color] duration-100 active:translate-y-1 active:shadow-none',
        'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
        checked
          ? 'border-brand bg-brand-soft text-brand-ink shadow-press-brand-soft'
          : 'border-dashed border-line-strong bg-surface text-muted shadow-press',
        className,
      )}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className={cx(
          'absolute top-2 right-2 flex size-6 items-center justify-center rounded-full border-2',
          checked
            ? 'border-brand-strong bg-brand-strong text-white'
            : 'border-line-strong bg-surface',
        )}
      >
        {checked && <CheckIcon />}
      </span>
      <img
        src={imageSrc}
        alt=""
        loading="lazy"
        className={cx(
          'aspect-[4/3] w-full max-w-24 rounded-md border border-line bg-white object-cover',
          !checked && 'opacity-40 grayscale',
        )}
      />
      <span className="text-sm leading-tight font-bold">{label}</span>
    </label>
  );
}
