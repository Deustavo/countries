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

// Borda de 1 px em todos os estados: a mais grossa é um `inset-ring`, que não ocupa espaço
// e por isso não muda a altura do botão ao responder.
const stateClasses: Record<OptionButtonState, string> = {
  idle: 'border-line bg-canvas/70 text-ink hover:border-ink hover:bg-canvas active:brightness-95',
  'selected-correct':
    'border-success bg-success-soft text-success-ink inset-ring inset-ring-success motion-safe:animate-bounce-reveal',
  'selected-wrong':
    'border-danger bg-danger-soft text-danger-ink inset-ring inset-ring-danger motion-safe:animate-shake',
  'reveal-correct':
    'border-success bg-success-soft text-success-ink inset-ring inset-ring-success motion-safe:animate-bounce-reveal motion-reduce:ring-4 motion-reduce:ring-success',
  disabled: 'border-line bg-transparent text-muted',
};

const srStatus: Partial<Record<OptionButtonState, string>> = {
  'selected-correct': 'sua resposta, correta',
  'selected-wrong': 'sua resposta, incorreta',
  'reveal-correct': 'resposta correta',
};

/** O mesmo resultado, em texto visível. */
const visibleStatus: Partial<Record<OptionButtonState, string>> = {
  'selected-correct': 'certa',
  'selected-wrong': 'sua resposta',
  'reveal-correct': 'certa',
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
        'flex min-h-14 short:min-h-12 w-full items-center gap-3 rounded-button border px-3 py-2 text-left md:min-h-15 lg:px-4',
        'text-[1.3125rem] leading-tight font-semibold transition-[background-color,border-color,filter] duration-100',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        stateClasses[state],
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
        {visibleStatus[state]}
      </span>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
