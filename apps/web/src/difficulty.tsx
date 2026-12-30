'use client';

import { loadDifficulty as loadFlagQuiz } from '@countries/flag-quiz/difficulty';
import {
  browserStorage,
  type ConfigStorage,
  type Difficulty,
  DIFFICULTY_LABELS,
} from '@countries/game-kit/settings';
import { loadDifficulty as loadMapGlobe } from '@countries/map-globe/difficulty';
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

/** Leitura de cada jogo com `showsDifficulty`, pelo `slug`: o registro só tem dados serializáveis. */
const loaders: Record<string, (storage: ConfigStorage | undefined) => Difficulty> = {
  bandeiras: loadFlagQuiz,
  mapa: loadMapGlobe,
};

/**
 * Dificuldade da próxima rodada do jogo, como legenda do botão "Jogar". O servidor não a conhece: a linha já
 * ocupa o lugar, e o texto aparece ao hidratar, sem mostrar antes um nível errado.
 */
export function DifficultyCaption({ id, slug }: { id: string; slug: string }) {
  const getDifficulty = () => loaders[slug]?.(browserStorage()) ?? null;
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
