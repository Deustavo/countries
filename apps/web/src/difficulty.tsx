'use client';

import { browserStorage, DIFFICULTY_LABELS, loadDifficulty } from '@countries/flag-quiz/difficulty';
import { ButtonCaption } from '@countries/ui';
import { useSyncExternalStore } from 'react';

/** Avisa quando a escolha pode ter mudado: em outra aba, ou ao voltar pelo navegador. */
function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

const getDifficulty = () => loadDifficulty(browserStorage());

/**
 * Dificuldade da próxima rodada, como legenda do botão "Jogar". O servidor não a conhece: a linha já
 * ocupa o lugar, e o texto aparece ao hidratar, sem mostrar antes um nível errado.
 */
export function DifficultyCaption({ id }: { id: string }) {
  const difficulty = useSyncExternalStore(subscribe, getDifficulty, () => null);
  return (
    <ButtonCaption id={id}>
      {difficulty && (
        <>
          <span className="sr-only">Dificuldade: </span>
          {DIFFICULTY_LABELS[difficulty]}
        </>
      )}
    </ButtonCaption>
  );
}
