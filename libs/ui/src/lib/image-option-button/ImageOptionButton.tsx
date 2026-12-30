import { cx } from '../cx';
import {
  type OptionButtonState,
  optionSrStatus,
  optionStateClasses,
  optionVisibleStatus,
} from '../option-button/option-status';

export type ImageOptionButtonProps = {
  /** Nome acessível: não aparece na tela. Em perguntas, não pode revelar a resposta. */
  label: string;
  imageSrc: string;
  state?: OptionButtonState;
  /** Número do atalho de teclado mostrado no botão (ex.: 1–4). */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

/**
 * Opção de resposta com imagem no lugar do texto, com os mesmos estados de `OptionButton`.
 * Fora de `idle`, continua focável, mas fica `aria-disabled` e ignora cliques.
 */
export function ImageOptionButton({
  label,
  imageSrc,
  state = 'idle',
  shortcut,
  onSelect,
  className,
}: ImageOptionButtonProps) {
  const interactive = state === 'idle';
  const status = optionSrStatus[state];

  return (
    <button
      type="button"
      aria-disabled={interactive ? undefined : true}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      onClick={interactive ? onSelect : undefined}
      className={cx(
        'flex w-full min-w-0 flex-col items-center gap-1 rounded-button border p-2 short:p-1.5',
        'font-semibold transition-[background-color,border-color,filter] duration-100',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        optionStateClasses[state],
        className,
      )}
    >
      {/* Fundo branco nos dois temas: algumas bandeiras têm transparência. */}
      <img
        src={imageSrc}
        alt={label}
        draggable={false}
        className={cx(
          'aspect-[4/3] w-full max-w-40 rounded-xs border border-line bg-white object-cover short:max-w-24',
          state === 'disabled' && 'opacity-50',
        )}
      />
      {/* Linha com altura fixa: o botão não cresce quando o resultado aparece. */}
      <span
        aria-hidden="true"
        className="flex h-5 w-full items-center justify-between gap-2 px-0.5 text-sm whitespace-nowrap"
      >
        <span>{shortcut}</span>
        <span>{optionVisibleStatus[state]}</span>
      </span>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
