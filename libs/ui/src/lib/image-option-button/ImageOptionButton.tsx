import { cx } from '../cx';
import { ImageTag, type ImageTagContent } from '../image-tag/ImageTag';
import {
  isStubDetached,
  type OptionButtonState,
  optionSrStatus,
  optionStateClasses,
  optionVisibleStatus,
} from '../option-button/option-status';
import { Ticket } from '../ticket/Ticket';

export type ImageOptionButtonProps = {
  /** Nome acessível: não aparece na tela. Em perguntas, não pode revelar a resposta. */
  label: string;
  imageSrc: string;
  /** Sigla sobre a imagem, com uma dica: diga o mesmo em `label`. */
  imageTag?: ImageTagContent;
  state?: OptionButtonState;
  /** Número do atalho de teclado mostrado no botão (ex.: 1–4). */
  shortcut?: number;
  onSelect?: () => void;
  className?: string;
};

/**
 * Opção de resposta com imagem no lugar do texto, com os mesmos estados de `OptionButton`. O canhoto
 * do bilhete, com o número e o resultado, fica embaixo.
 * Fora de `idle`, continua focável, mas fica `aria-disabled` e ignora cliques.
 */
export function ImageOptionButton({
  label,
  imageSrc,
  imageTag,
  state = 'idle',
  shortcut,
  onSelect,
  className,
}: ImageOptionButtonProps) {
  const interactive = state === 'idle';
  const status = optionSrStatus[state];
  const hasStub = shortcut !== undefined;
  // Altura fixa: o botão não cresce quando o resultado aparece.
  const footer = (
    <span
      aria-hidden="true"
      className="flex h-5 w-full items-center justify-between gap-2 text-sm whitespace-nowrap"
    >
      <span>{shortcut}</span>
      <span>{optionVisibleStatus[state]}</span>
    </span>
  );

  return (
    <button
      type="button"
      aria-disabled={interactive ? undefined : true}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      onClick={interactive ? onSelect : undefined}
      className={cx(
        'flex w-full min-w-0 rounded-button font-semibold',
        'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        interactive ? 'cursor-pointer' : 'cursor-default',
        optionStateClasses[state],
        className,
      )}
    >
      <Ticket
        tear="bottom"
        stub={hasStub ? footer : undefined}
        detached={isStubDetached(state)}
        stubClassName="px-2.5 pt-1.5 pb-1 short:pt-1 short:pb-0.5"
        className="flex-col items-center gap-1 p-2 short:p-1.5"
      >
        {/* Fundo branco nos dois temas: algumas bandeiras têm transparência. */}
        <span className="relative w-full max-w-40 short:max-w-24">
          <img
            src={imageSrc}
            alt={label}
            draggable={false}
            className={cx(
              'aspect-[4/3] w-full rounded-xs border border-line bg-white object-cover',
              state === 'disabled' && 'opacity-50',
            )}
          />
          {imageTag && <ImageTag {...imageTag} insideButton />}
        </span>
        {!hasStub && footer}
      </Ticket>
      {status && <span className="sr-only">{` (${status})`}</span>}
    </button>
  );
}
