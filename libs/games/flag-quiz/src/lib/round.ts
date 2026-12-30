import type { Country } from '@countries/countries';
import { areLookalikes, type LookalikeScope } from './lookalikes';
import { type Rng, sample, shuffle } from './rng';

/** O mínimo do catálogo que o jogo precisa. */
export type QuizCountry = Pick<Country, 'code' | 'name' | 'aliases' | 'region' | 'sovereign'>;

/** Tipos de pergunta, na ordem fixa de exibição da configuração. */
export const QUESTION_TYPES = ['flag-to-name', 'name-to-flag', 'type-name', 'match-pairs'] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number];

/** Escolher entre 4: o nome da bandeira mostrada, ou a bandeira do nome mostrado. */
export type ChoiceQuestion = {
  type: 'flag-to-name' | 'name-to-flag';
  answer: QuizCountry;
  /** 4 opções distintas em ordem aleatória, exatamente uma é `answer`. */
  options: QuizCountry[];
};

/** Escrever o nome da bandeira mostrada. */
export type TextQuestion = { type: 'type-name'; answer: QuizCountry };

/** Ligar 4 bandeiras aos seus nomes. `answer` é o país sorteado, um dos 4. */
export type PairsQuestion = {
  type: 'match-pairs';
  answer: QuizCountry;
  /** Os mesmos 4 países nas duas colunas, cada uma embaralhada à parte. */
  flags: QuizCountry[];
  names: QuizCountry[];
};

export type Question = ChoiceQuestion | TextQuestion | PairsQuestion;

export type RoundOptions = {
  size?: number;
  /** Tipos de pergunta da rodada, distribuídos por igual; padrão: todos. */
  types?: readonly QuestionType[];
  /** Bandeiras parecidas que não se misturam numa pergunta; padrão: todas. */
  separate?: LookalikeScope;
};

export const ROUND_SIZE = 10;
export const OPTIONS_PER_QUESTION = 4;
/** Quantos distratores, no máximo, vêm da mesma região da resposta. */
export const SAME_REGION_DISTRACTORS = 2;
/** Na rodada infinita, por quantas perguntas um país não volta a ser sorteado, no máximo. */
export const MAX_REPEAT_DISTANCE = 10;

/**
 * Sequência de tipos: blocos com todos os tipos, cada um embaralhado, cortados no tamanho.
 * Assim, as quantidades de dois tipos nunca diferem em mais de uma.
 */
function sequenceTypes(types: readonly QuestionType[], size: number, rng: Rng): QuestionType[] {
  const sequence: QuestionType[] = [];
  while (sequence.length < size) sequence.push(...shuffle(types, rng));
  return sequence.slice(0, size);
}

/**
 * A resposta e 3 distratores: até 2 da mesma região, e o resto do catálogo geral. Um país parecido
 * com qualquer um dos já escolhidos fica de fora, a não ser que falte com quem completar.
 */
function withDistractors(
  answer: QuizCountry,
  catalog: readonly QuizCountry[],
  rng: Rng,
  separate: LookalikeScope,
): QuizCountry[] {
  const chosen = [answer];
  const isNew = (c: QuizCountry) => chosen.every((other) => other.code !== c.code);
  const isDistinct = (c: QuizCountry) =>
    chosen.every((other) => !areLookalikes(other.code, c.code, separate));
  /** Acrescenta, em ordem aleatória, os que `accepts` aceita, até `chosen` ter `size` países. */
  const fill = (
    candidates: readonly QuizCountry[],
    size: number,
    accepts: (c: QuizCountry) => boolean,
  ) => {
    for (const candidate of shuffle(candidates, rng)) {
      if (chosen.length >= size) return;
      if (isNew(candidate) && accepts(candidate)) chosen.push(candidate);
    }
  };

  const sameRegion = catalog.filter((c) => c.region === answer.region);
  fill(sameRegion, 1 + SAME_REGION_DISTRACTORS, isDistinct);
  fill(catalog, OPTIONS_PER_QUESTION, isDistinct);
  fill(catalog, OPTIONS_PER_QUESTION, () => true);
  return chosen;
}

function createQuestion(
  type: QuestionType,
  answer: QuizCountry,
  catalog: readonly QuizCountry[],
  rng: Rng,
  separate: LookalikeScope,
): Question {
  switch (type) {
    case 'type-name':
      return { type, answer };
    case 'match-pairs': {
      const countries = withDistractors(answer, catalog, rng, separate);
      return { type, answer, flags: shuffle(countries, rng), names: shuffle(countries, rng) };
    }
    default:
      return {
        type,
        answer,
        options: shuffle(withDistractors(answer, catalog, rng, separate), rng),
      };
  }
}

function assertPlayable(
  catalog: readonly QuizCountry[],
  types: readonly QuestionType[],
  size: number,
) {
  if (catalog.length < Math.max(size, OPTIONS_PER_QUESTION)) {
    throw new Error(`Catálogo pequeno demais: ${catalog.length} entradas para ${size} perguntas`);
  }
  if (types.length === 0) throw new Error('A rodada precisa de pelo menos um tipo de pergunta');
}

/**
 * Sorteia uma rodada: `size` países distintos do catálogo, um por pergunta, com os tipos de
 * pergunta distribuídos por igual em ordem aleatória.
 */
export function createRound(
  catalog: readonly QuizCountry[],
  rng: Rng,
  { size = ROUND_SIZE, types = QUESTION_TYPES, separate = 'all' }: RoundOptions = {},
): Question[] {
  assertPlayable(catalog, types, size);

  const sequence = sequenceTypes(types, size, rng);
  return sample(catalog, size, rng).map((answer, i) =>
    createQuestion(sequence[i], answer, catalog, rng, separate),
  );
}

export type EndlessBlockOptions = {
  /** Tipos de pergunta da rodada; padrão: todos. */
  types?: readonly QuestionType[];
  /** Perguntas que a rodada já tem, para não repetir as bandeiras recentes. */
  previous?: readonly Question[];
  /** Bandeiras parecidas que não se misturam numa pergunta; padrão: todas. */
  separate?: LookalikeScope;
};

/**
 * Sorteia mais perguntas para a rodada infinita: uma de cada tipo, em ordem aleatória. Um país
 * pode voltar, mas não nas perguntas seguintes: a distância é de `MAX_REPEAT_DISTANCE` ou, nos
 * conjuntos pequenos, metade do conjunto, para sempre sobrar mais de um candidato.
 */
export function createEndlessBlock(
  pool: readonly QuizCountry[],
  rng: Rng,
  { types = QUESTION_TYPES, previous = [], separate = 'all' }: EndlessBlockOptions = {},
): Question[] {
  assertPlayable(pool, types, 1);
  const distance = Math.min(MAX_REPEAT_DISTANCE, Math.floor(pool.length / 2));
  const recent = previous.slice(-distance).map((q) => q.answer.code);

  return shuffle(types, rng).map((type) => {
    const blocked = new Set(recent.slice(-distance));
    const [answer] = sample(
      pool.filter((c) => !blocked.has(c.code)),
      1,
      rng,
    );
    recent.push(answer.code);
    return createQuestion(type, answer, pool, rng, separate);
  });
}
