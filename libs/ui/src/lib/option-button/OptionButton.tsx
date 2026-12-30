import { cx } from '../cx';

export type OptionButtonState =
  'idle' | 'selected-correct' | 'selected-wrong' | 'reveal-correct' | 'disabled';

export type OptionButtonProps = {
  label: string;
  state?: OptionButtonState;
  /** Número do atalho de teclado mostrado no botão (ex.: 1–4). */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

const stateClasses: Record<OptionButtonState, string> = {
  idle: 'border-line bg-surface text-ink shadow-press hover:bg-canvas active:translate-y-1 active:shadow-none',
  'selected-correct':
    'border-success bg-success-soft text-success-ink shadow-press-success-soft motion-safe:animate-bounce-reveal',
  'selected-wrong':
    'border-danger bg-danger-soft text-danger-ink shadow-press-danger-soft motion-safe:animate-shake',
  'reveal-correct':
    'border-success bg-success-soft text-success-ink shadow-press-success-soft motion-safe:animate-bounce-reveal motion-reduce:ring-4 motion-reduce:ring-success',
  disabled: 'border-line bg-surface text-muted opacity-60 shadow-press',
};

const shortcutClasses: Record<OptionButtonState, string> = {
  idle: 'border-line text-muted',
  'selected-correct': 'border-success text-success-ink',
  'selected-wrong': 'border-danger text-danger-ink',
  'reveal-correct': 'border-success text-success-ink',
  disabled: 'border-line text-muted',
};

const srStatus: Partial<Record<OptionButtonState, string>> = {
  'selected-correct': 'sua resposta, correta',
  'selected-wrong': 'sua resposta, incorreta',
  'reveal-correct': 'resposta correta',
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
  const status = srStatus[state];

  return (
    <button
      type="button"
      aria-disabled={interactive ? undefined : true}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      onClick={interactive ? onSelect : undefined}
      className={cx(
        'flex min-h-14 w-full items-center gap-3 rounded-button border-2 px-4 py-3 text-left',
        'text-base font-bold transition-[transform,box-shadow,background-color] duration-100',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        stateClasses[state],
        className,
      )}
    >
      {shortcut !== undefined && (
        <span
          aria-hidden="true"
          className={cx(
            'flex size-7 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-extrabold',
            shortcutClasses[state],
          )}
        >
          {shortcut}
        </span>
      )}
      <span className="flex-1">{label}</span>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
