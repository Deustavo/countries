import { drawUnrepeated, type Rng, sample } from '@countries/game-kit/settings';
import type { Target } from './round-state';

const toTarget = ({ code, name }: Target): Target => ({ code, name });

/** Sorteia `size` países distintos do conjunto. */
export function createRound(pool: readonly Target[], rng: Rng, size: number): Target[] {
  return sample(pool, size, rng).map(toTarget);
}

/** Próxima pergunta da rodada infinita: um país que não apareceu há pouco. */
export function nextEndless(
  pool: readonly Target[],
  previous: readonly Target[],
  rng: Rng,
): Target {
  return toTarget(
    drawUnrepeated(
      pool,
      previous.map((c) => c.code),
      rng,
    ),
  );
}
