import { type Rng, sample } from './rng';

/** Na rodada infinita, por quantas perguntas um país não volta a ser sorteado, no máximo. */
export const MAX_REPEAT_DISTANCE = 10;

/**
 * Sorteia o próximo país da rodada infinita. Ele pode voltar, mas não nas perguntas seguintes: a
 * distância é de `MAX_REPEAT_DISTANCE` ou, nos conjuntos pequenos, metade do conjunto, para sempre
 * sobrar mais de um candidato. `previous` são os códigos já perguntados, do mais antigo ao mais novo.
 */
export function drawUnrepeated<T extends { code: string }>(
  pool: readonly T[],
  previous: readonly string[],
  rng: Rng,
): T {
  const distance = Math.min(MAX_REPEAT_DISTANCE, Math.floor(pool.length / 2));
  const blocked = new Set(distance > 0 ? previous.slice(-distance) : []);
  const [drawn] = sample(
    pool.filter((c) => !blocked.has(c.code)),
    1,
    rng,
  );
  if (!drawn) throw new Error('Sem países para sortear');
  return drawn;
}
