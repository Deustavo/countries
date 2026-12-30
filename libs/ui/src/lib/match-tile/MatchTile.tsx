import { cx } from '../cx';
import { ImageTag, type ImageTagContent } from '../image-tag/ImageTag';
import { Ticket } from '../ticket/Ticket';

export type MatchTileState = 'idle' | 'selected' | 'matched' | 'wrong';

export type MatchTileProps = {
  /** Texto do bloco; com `imageSrc`, só o nome acessível. */
  label: string;
  /** Mostra a imagem no lugar do texto. */
  imageSrc?: string;
  /** Sigla sobre a imagem, com uma dica: diga o mesmo em `label`. */
  imageTag?: ImageTagContent;
  state?: MatchTileState;
  /** Identifica o par nos dois blocos quando `matched` (ex.: "A"). */
  badge?: string;
  /** Número do atalho de teclado; some quando o bloco é ligado. */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

// O fundo é sempre opaco (veja `ticket.css`), e a linha mais grossa não ocupa espaço.
const stateClasses: Record<MatchTileState, string> = {
  idle: 'text-ink [--ticket-line:var(--color-line)] [--ticket-fill:var(--color-canvas)] hover:[--ticket-line:var(--color-ink)] active:brightness-95',
  selected:
    'text-brand-ink [--ticket-line:var(--color-brand)] [--ticket-fill:var(--color-brand-soft)] [--ticket-width:2px]',
  matched:
    'text-success-ink [--ticket-line:var(--color-success)] [--ticket-fill:var(--color-success-soft)] [--ticket-width:2px]',
  wrong:
    'text-danger-ink [--ticket-line:var(--color-danger)] [--ticket-fill:var(--color-danger-soft)] [--ticket-width:2px] motion-safe:animate-shake',
};

/**
 * Bloco de um jogo de ligar pares, com imagem ou texto, em forma de bilhete. O canhoto se destaca
 * em `selected` e `matched`; em `wrong` ele continua preso, porque o bloco pode ser escolhido de
 * novo. `matched` continua focável, mas fica `aria-disabled` e ignora cliques.
 */
export function MatchTile({
  label,
  imageSrc,
  imageTag,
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
        'flex w-full min-w-0 rounded-button text-left text-base leading-tight font-semibold max-[24rem]:text-[0.9375rem] md:text-xl',
        // Em telas estreitas, o canhoto só se afasta: girado, ele passaria sobre o bloco vizinho.
        'max-md:[--ticket-tilt:0deg]',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        matched ? 'cursor-default' : 'cursor-pointer',
        stateClasses[state],
        className,
      )}
    >
      <Ticket
        tear="left"
        // O canhoto existe também sem atalho: ele mostra a letra do par ou o erro.
        stub={
          <span
            className={cx(
              'flex size-5.5 items-center justify-center rounded-full text-sm font-bold md:size-7',
              matched && 'bg-success-strong text-white',
              state === 'wrong' && 'bg-danger-strong text-white',
            )}
          >
            {mark}
          </span>
        }
        detached={matched || state === 'selected'}
        stubClassName="w-8 justify-end pr-1 max-md:[--notch:5px] md:w-12 md:pr-2"
        className="min-h-14 items-center py-1.5 pr-2.5 pl-2 max-md:[--notch:5px] md:min-h-15 md:pr-4 md:pl-3.5"
      >
        {imageSrc ? (
          <span className="flex min-w-0 flex-1 justify-center">
            {/* Fundo branco nos dois temas: algumas bandeiras têm transparência. */}
            <span className="relative aspect-[4/3] h-15 max-w-full short:h-12 md:h-16">
              <img
                src={imageSrc}
                alt={label}
                draggable={false}
                className="size-full rounded-xs border border-line bg-white object-cover"
              />
              {imageTag && <ImageTag {...imageTag} insideButton />}
            </span>
          </span>
        ) : (
          <span className="min-w-0 flex-1 wrap-break-word max-[24rem]:hyphens-auto max-[24rem]:[hyphenate-limit-chars:10_4_4]">
            {label}
          </span>
        )}
      </Ticket>
      {matched && <span className="sr-only">{badge ? ` (par ${badge})` : ' (ligado)'}</span>}
      {state === 'wrong' && <span className="sr-only"> (par errado)</span>}
    </button>
  );
}
