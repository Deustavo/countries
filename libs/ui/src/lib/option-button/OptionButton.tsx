import { cx } from '../cx';
import { Ticket } from '../ticket/Ticket';
import {
  isStubDetached,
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
 * Opção de resposta de múltipla escolha, em forma de bilhete: o número do atalho fica no canhoto,
 * que se destaca na opção escolhida. Fora do estado `idle` o botão continua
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
        'flex w-full rounded-button text-left text-xl leading-tight font-semibold short:text-lg',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        optionStateClasses[state],
        className,
      )}
    >
      <Ticket
        tear="left"
        stub={shortcut}
        detached={isStubDetached(state)}
        stubClassName="w-11 justify-center pl-1.5 text-sm short:w-10"
        className="min-h-14 items-center gap-2 py-2 pr-4 pl-3.5 short:min-h-12 short:pl-3 md:min-h-15"
      >
        <span className="min-w-0 flex-1 wrap-break-word">{label}</span>
        {/* Largura reservada em todos os estados: o rótulo não quebra de outro jeito ao responder.
            Em telas muito estreitas, o resultado ocupa duas linhas, para sobrar espaço ao rótulo. */}
        <span
          aria-hidden="true"
          className="w-21 shrink-0 text-right text-sm leading-none max-[24rem]:w-16"
        >
          {optionVisibleStatus[state]}
        </span>
      </Ticket>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
