import { cx } from './cx';

/**
 * Forma de tecla, comum a `Button`, `ToggleChip` e `SegmentedControl`: a face fica sobre uma base
 * de 4 px na cor de `--key-edge`. A base é uma sombra e a descida é um `translate`: nenhuma das
 * duas ocupa espaço nem move os vizinhos. Um controle indisponível não tem base nem afunda.
 */
const keyFace =
  'relative rounded-key transition-[translate,box-shadow,background-color,border-color,filter] duration-100 motion-reduce:transition-none';

/** Levantada, com a base à vista; afunda enquanto pressionada. */
export const keyRaised = cx(
  keyFace,
  'available:shadow-[0_4px_0_var(--key-edge)]',
  'available:active:translate-y-1 available:active:shadow-none',
  // Ao descer, o alto da tecla sairia de baixo do ponteiro e o clique se perderia: esta faixa
  // transparente cobre o vão.
  'before:absolute before:-inset-x-px before:-top-1.5 before:hidden before:h-1.5 available:active:before:block',
);

/** Afundada e sem base: a escolha marcada. */
export const keySunk = cx(keyFace, 'translate-y-1');

/** Escolha em forma de tecla (chip ou segmento): afundada e na cor da marca quando marcada. */
export function choiceKeyClasses({ checked, disabled }: { checked: boolean; disabled: boolean }) {
  return cx(
    checked && !disabled ? keySunk : disabled ? keyFace : keyRaised,
    'border text-base font-semibold select-none [--key-edge:var(--color-ink)]',
    'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
    checked ? 'border-brand-strong bg-brand-strong text-on-brand' : 'border-ink bg-canvas text-ink',
    disabled
      ? 'cursor-not-allowed opacity-50'
      : cx('cursor-pointer', checked ? 'hover:brightness-110' : 'hover:bg-brand-soft'),
  );
}
