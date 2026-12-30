export type OptionButtonState =
  'idle' | 'selected-correct' | 'selected-wrong' | 'reveal-correct' | 'disabled';

const correct =
  'text-success-ink [--ticket-line:var(--color-success)] [--ticket-fill:var(--color-success-soft)] [--ticket-width:2px] motion-safe:animate-bounce-reveal';

/**
 * Cores do bilhete em cada estado, comuns a `OptionButton` e `ImageOptionButton`. O fundo é sempre
 * opaco (veja `ticket.css`), e a linha mais grossa não ocupa espaço: a altura não muda ao responder.
 */
export const optionStateClasses: Record<OptionButtonState, string> = {
  idle: 'text-ink [--ticket-line:var(--color-line)] [--ticket-fill:var(--color-canvas)] hover:[--ticket-line:var(--color-ink)] active:brightness-95',
  'selected-correct': correct,
  'selected-wrong':
    'text-danger-ink [--ticket-line:var(--color-danger)] [--ticket-fill:var(--color-danger-soft)] [--ticket-width:2px] motion-safe:animate-shake',
  'reveal-correct': `${correct} motion-reduce:ring-4 motion-reduce:ring-success`,
  disabled: 'text-muted [--ticket-line:var(--color-line)] [--ticket-fill:var(--color-surface)]',
};

/** O canhoto se destaca só na opção escolhida; na correta revelada após um erro, continua preso. */
export function isStubDetached(state: OptionButtonState): boolean {
  return state === 'selected-correct' || state === 'selected-wrong';
}

export const optionSrStatus: Partial<Record<OptionButtonState, string>> = {
  'selected-correct': 'sua resposta, correta',
  'selected-wrong': 'sua resposta, incorreta',
  'reveal-correct': 'resposta correta',
};

/** O mesmo resultado, em texto visível. */
export const optionVisibleStatus: Partial<Record<OptionButtonState, string>> = {
  'selected-correct': 'certa',
  'selected-wrong': 'sua resposta',
  'reveal-correct': 'certa',
};
