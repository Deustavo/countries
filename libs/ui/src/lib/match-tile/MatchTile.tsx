import { cx } from '../cx';

export type MatchTileState = 'idle' | 'selected' | 'matched' | 'wrong';

export type MatchTileProps = {
  /** Texto do bloco; com `imageSrc`, só o nome acessível. */
  label: string;
  /** Mostra a imagem no lugar do texto. */
  imageSrc?: string;
  state?: MatchTileState;
  /** Identifica o par nos dois blocos quando `matched` (ex.: "A"). */
  badge?: string;
  /** Número do atalho de teclado; some quando o bloco é ligado. */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

// Borda de 1 px em todos os estados; a mais grossa é um `inset-ring`, que não ocupa espaço.
const stateClasses: Record<MatchTileState, string> = {
  idle: 'border-line bg-canvas/70 text-ink hover:border-ink hover:bg-canvas active:brightness-95',
  selected: 'border-brand bg-brand-soft text-brand-ink inset-ring-2 inset-ring-brand',
  matched: 'border-success bg-success-soft text-success-ink inset-ring inset-ring-success',
  wrong:
    'border-danger bg-danger-soft text-danger-ink inset-ring inset-ring-danger motion-safe:animate-shake',
};

/**
 * Bloco de um jogo de ligar pares, com imagem ou texto. `matched` continua focável, mas fica
 * `aria-disabled` e ignora cliques; `wrong` pode ser escolhido de novo.
 */
export function MatchTile({
  label,
  imageSrc,
  state = 'idle',
  badge,
  shortcut,
  onSelect,
  className,
}: MatchTileProps) {
  const matched = state === 'matched';
  // O mesmo espaço mostra o atalho, a letra do par ou o erro: o resto do bloco não se move.
  const mark = matched ? badge : state === 'wrong' ? '✕' : shortcut;

  return (
    <button
      type="button"
      aria-pressed={matched ? undefined : state === 'selected'}
      aria-disabled={matched ? true : undefined}
      aria-keyshortcuts={shortcut !== undefined && !matched ? String(shortcut) : undefined}
      onClick={matched ? undefined : onSelect}
      className={cx(
        'flex min-h-14 w-full min-w-0 items-center gap-1.5 rounded-button border px-1.5 py-1.5 text-left md:min-h-15 md:gap-3 md:px-3',
        'text-base leading-tight font-semibold transition-[background-color,border-color,filter] duration-100 md:text-[1.3125rem]',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        matched ? 'cursor-default' : 'cursor-pointer',
        stateClasses[state],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'flex size-5.5 shrink-0 items-center justify-center rounded-full text-sm font-bold md:size-7',
          matched && 'bg-success-strong text-white',
          state === 'wrong' && 'bg-danger-strong text-white',
        )}
      >
        {mark}
      </span>
      {imageSrc ? (
        <span className="flex min-w-0 flex-1 justify-center">
          {/* Fundo branco nos dois temas: algumas bandeiras têm transparência. */}
          <img
            src={imageSrc}
            alt={label}
            draggable={false}
            className="aspect-[4/3] h-15 max-w-full rounded-xs border border-line bg-white object-cover short:h-12 md:h-16"
          />
        </span>
      ) : (
        <span className="min-w-0 flex-1 wrap-break-word">{label}</span>
      )}
      {matched && <span className="sr-only">{badge ? ` (par ${badge})` : ' (ligado)'}</span>}
      {state === 'wrong' && <span className="sr-only"> (par errado)</span>}
    </button>
  );
}
