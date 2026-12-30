import { DEFAULT_POOL_CONFIG, MIN_POOL_SIZE, type PoolConfig } from '@countries/game-kit/settings';
import { QUESTION_TYPES, type QuestionType } from './round';

/** Configuração de uma rodada: a comum a todos os jogos e os tipos de pergunta marcados. */
export type QuizConfig = PoolConfig & { questionTypes: QuestionType[] };

/** Nomes dos tipos de pergunta na interface. */
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  'flag-to-name': 'Escolher o país',
  'name-to-flag': 'Escolher a bandeira',
  'type-name': 'Escrever o nome',
  'match-pairs': 'Ligar os pares',
};

/**
 * Base dos níveis de dificuldade e padrão de cada campo guardado que for inválido. A primeira visita
 * não usa esta configuração, e sim a do nível fácil (`DEFAULT_SETTINGS`).
 */
export const DEFAULT_CONFIG: QuizConfig = {
  ...DEFAULT_POOL_CONFIG,
  questionTypes: [...QUESTION_TYPES],
};

/** O que impede a rodada de começar, se algo impede: faltam bandeiras (vem antes) ou tipos de pergunta. */
export function startBlocker(config: QuizConfig, poolSize: number): 'pool' | 'types' | undefined {
  if (poolSize < MIN_POOL_SIZE) return 'pool';
  return config.questionTypes.length === 0 ? 'types' : undefined;
}
