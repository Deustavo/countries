export type OptionButtonState =
  'idle' | 'selected-correct' | 'selected-wrong' | 'reveal-correct' | 'disabled';

/**
 * Visual de cada estado, comum a `OptionButton` e `ImageOptionButton`. Borda de 1 px em
 * todos: a mais grossa é um `inset-ring`, que não ocupa espaço e por isso não muda a altura
 * do botão ao responder.
 */
export const optionStateClasses: Record<OptionButtonState, string> = {
  idle: 'border-line bg-canvas/70 text-ink hover:border-ink hover:bg-canvas active:brightness-95',
  'selected-correct':
    'border-success bg-success-soft text-success-ink inset-ring inset-ring-success motion-safe:animate-bounce-reveal',
  'selected-wrong':
    'border-danger bg-danger-soft text-danger-ink inset-ring inset-ring-danger motion-safe:animate-shake',
  'reveal-correct':
    'border-success bg-success-soft text-success-ink inset-ring inset-ring-success motion-safe:animate-bounce-reveal motion-reduce:ring-4 motion-reduce:ring-success',
  disabled: 'border-line bg-transparent text-muted',
};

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
