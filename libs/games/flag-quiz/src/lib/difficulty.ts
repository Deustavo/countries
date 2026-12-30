import { createLevels, type Difficulty, type GameSettings } from '@countries/game-kit/settings';
import { DEFAULT_CONFIG, type QuizConfig } from './config';
import type { LookalikeScope } from './lookalikes';

export type QuizSettings = GameSettings<QuizConfig>;

export const { levelConfig, activeConfig, selectDifficulty } = createLevels(DEFAULT_CONFIG);

/** Bandeiras parecidas que não se misturam numa pergunta: no difícil, só as quase idênticas. */
export function separatedLookalikes(difficulty: Difficulty): LookalikeScope {
  return difficulty === 'hard' ? 'near-identical' : 'all';
}
