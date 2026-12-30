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
        'relative flex cursor-pointer flex-col items-center gap-2 rounded-button border p-3 text-center select-none',
        'transition-[background-color,border-color,filter] duration-100 hover:border-brand active:brightness-90',
        'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
        checked
          ? 'border-brand bg-brand-soft text-brand-ink'
          : 'border-dashed border-line-strong bg-canvas text-muted',
        className,
      )}
    >
      {/* Do tamanho do bloco, e não `sr-only`: ao receber o foco, o navegador rola até o bloco
          inteiro aparecer, e não só até um ponto dele. */}
      <input
        type="checkbox"
        className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span
        aria-hidden="true"
        className={cx(
          'absolute top-2 right-2 flex size-6 items-center justify-center rounded-button border',
          checked
            ? 'border-brand-strong bg-brand-strong text-on-brand'
            : 'border-line-strong bg-canvas',
        )}
      >
        {checked && <CheckIcon />}
      </span>
      <img
        src={imageSrc}
        alt=""
        loading="lazy"
        className={cx(
          'aspect-[4/3] w-full max-w-24 rounded-xs border border-line bg-white object-cover',
          !checked && 'opacity-40 grayscale',
        )}
      />
      <span className="text-sm leading-tight font-bold">{label}</span>
    </label>
  );
}
