import { cx } from '../cx';
import {
  type OptionButtonState,
  optionSrStatus,
  optionStateClasses,
  optionVisibleStatus,
} from './option-status';

export type { OptionButtonState };

export type OptionButtonProps = {
  label: string;
  state?: OptionButtonState;
  /** Número do atalho de teclado mostrado no botão (ex.: 1–4). */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

/**
 * Opção de resposta de múltipla escolha. Fora do estado `idle` o botão continua
 * focável, mas fica `aria-disabled` e ignora cliques.
 */
export function OptionButton({
  label,
  state = 'idle',
  shortcut,
  onSelect,
  className,
}: OptionButtonProps) {
  const interactive = state === 'idle';
  const status = optionSrStatus[state];

  return (
    <button
      type="button"
      aria-disabled={interactive ? undefined : true}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      onClick={interactive ? onSelect : undefined}
      className={cx(
        'flex min-h-14 short:min-h-12 w-full items-center gap-3 rounded-button border px-3 py-2 text-left md:min-h-15 lg:px-4',
        'text-[1.3125rem] leading-tight font-semibold transition-[background-color,border-color,filter] duration-100',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        optionStateClasses[state],
        className,
      )}
    >
      {shortcut !== undefined && (
        <span aria-hidden="true" className="shrink-0 border-r border-current/30 pr-3 text-sm">
          {shortcut}
        </span>
      )}
      <span className="min-w-0 flex-1 wrap-break-word">{label}</span>
      {/* Largura reservada em todos os estados: o rótulo não quebra de outro jeito ao responder. */}
      <span aria-hidden="true" className="w-19 shrink-0 text-right text-sm whitespace-nowrap">
        {optionVisibleStatus[state]}
      </span>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
