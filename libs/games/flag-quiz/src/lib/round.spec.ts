import { getCountries } from '@countries/countries';
import { DEFAULT_CONFIG, effectiveRoundSize, type QuizConfig, selectPool } from './config';
import {
  type ChoiceQuestion,
  createRound as createMixedRound,
  type PairsQuestion,
  QUESTION_TYPES,
  type QuestionType,
  type QuizCountry,
  type RoundOptions,
} from './round';
import { type Rng, seededRng } from './rng';

const catalog = getCountries();

/** Rodada só de "Escolher o país". */
const createRound = (from: readonly QuizCountry[], rng: Rng, size?: number) =>
  createMixedRound(from, rng, { size, types: ['flag-to-name'] }) as ChoiceQuestion[];

describe('createRound', () => {
  it('cria 10 perguntas com respostas distintas', () => {
    const round = createRound(catalog, seededRng(1));
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.answer.code)).size).toBe(10);
  });

  it('cada pergunta tem 4 opções distintas e exatamente uma correta', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const q of createRound(catalog, seededRng(seed))) {
        const codes = q.options.map((o) => o.code);
        const names = q.options.map((o) => o.name);
        expect(codes).toHaveLength(4);
        expect(new Set(codes).size).toBe(4);
        expect(new Set(names).size).toBe(4);
        expect(codes.filter((c) => c === q.answer.code)).toHaveLength(1);
      }
    }
  });

  it('a posição da opção correta varia', () => {
    const positions = new Set<number>();
    for (let seed = 1; seed <= 5; seed++) {
      for (const q of createRound(catalog, seededRng(seed))) {
        positions.add(q.options.findIndex((o) => o.code === q.answer.code));
      }
    }
    expect([...positions].sort()).toEqual([0, 1, 2, 3]);
  });

  it('usa 2 distratores da mesma região quando a região tem entradas suficientes', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const q of createRound(catalog, seededRng(seed))) {
        const sameRegion = q.options.filter(
          (o) => o.code !== q.answer.code && o.region === q.answer.region,
        );
        expect(sameRegion.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('completa com o catálogo geral quando a região tem poucas entradas', () => {
    const small: QuizCountry[] = [
      { code: 'AQ', name: 'Antártida', region: 'Antártida', sovereign: false },
      { code: 'BR', name: 'Brasil', region: 'Américas', sovereign: true },
      { code: 'AR', name: 'Argentina', region: 'Américas', sovereign: true },
      { code: 'CL', name: 'Chile', region: 'Américas', sovereign: true },
      { code: 'PE', name: 'Peru', region: 'Américas', sovereign: true },
    ];
    const [q] = createRound(small, seededRng(3), 1);
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.code)).size).toBe(4);
  });

  it('é determinística para a mesma seed e varia entre seeds', () => {
    const codes = (seed: number) => createRound(catalog, seededRng(seed)).map((q) => q.answer.code);
    expect(codes(42)).toEqual(codes(42));
    expect(codes(42)).not.toEqual(codes(43));
  });

  it('falha com catálogo menor que a rodada', () => {
    expect(() => createRound(catalog.slice(0, 5), seededRng(1))).toThrow();
  });
});

describe('createRound com o conjunto configurado', () => {
  const roundFor = (overrides: Partial<QuizConfig>, seed: number) => {
    const config = { ...DEFAULT_CONFIG, ...overrides };
    const pool = selectPool(catalog, config);
    return {
      pool,
      round: createRound(pool, seededRng(seed), effectiveRoundSize(config, pool.length)),
    };
  };

  it('conjunto só da Oceania: respostas e distratores são todos da Oceania', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { round } = roundFor({ regions: ['Oceania'] }, seed);
      expect(round).toHaveLength(10);
      for (const q of round) {
        expect(q.options.every((o) => o.region === 'Oceania')).toBe(true);
      }
    }
  });

  it('conjunto de exatamente 4: cada pergunta mostra essas 4 bandeiras', () => {
    const four = catalog
      .filter((c) => c.region === 'Oceania')
      .slice(0, 4)
      .map((c) => c.code);
    const excluded = catalog
      .filter((c) => c.region === 'Oceania' && !four.includes(c.code))
      .map((c) => c.code);
    const { pool, round } = roundFor({ regions: ['Oceania'], excluded }, 7);
    expect(codes(pool).sort()).toEqual([...four].sort());
    expect(round).toHaveLength(4);
    expect(new Set(round.map((q) => q.answer.code)).size).toBe(4);
    for (const q of round) expect(codes(q.options).sort()).toEqual([...four].sort());
  });

  it('o Brasil excluído nunca aparece, nem como resposta nem como distrator', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { round } = roundFor({ regions: ['Américas'], excluded: ['BR'], size: 'all' }, seed);
      expect(round).toHaveLength(48);
      for (const q of round) expect(codes(q.options)).not.toContain('BR');
    }
  });

  it('"Todas" usa cada bandeira do conjunto como resposta exatamente uma vez', () => {
    const { pool, round } = roundFor({ regions: ['Oceania'], size: 'all' }, 3);
    expect(round).toHaveLength(26);
    expect(round.map((q) => q.answer.code).sort()).toEqual(codes(pool).sort());
  });
});

describe('tipos de pergunta na rodada', () => {
  const roundOf = (seed: number, options?: RoundOptions) =>
    createMixedRound(catalog, seededRng(seed), options);
  const count = (types: QuestionType[], type: QuestionType) =>
    types.filter((t) => t === type).length;

  it.each([5, 10, 20])('com %i perguntas, os quatro tipos aparecem por igual', (size) => {
    for (let seed = 1; seed <= 30; seed++) {
      const types = roundOf(seed, { size }).map((q) => q.type);
      const counts = QUESTION_TYPES.map((t) => count(types, t));
      expect(types).toHaveLength(size);
      expect(Math.min(...counts)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    }
  });

  it('a ordem dos tipos varia', () => {
    const orders = [1, 2, 3, 4, 5].map((seed) =>
      roundOf(seed)
        .map((q) => q.type)
        .join(),
    );
    expect(new Set(orders).size).toBeGreaterThan(1);
  });

  it('só usa os tipos pedidos', () => {
    const types = roundOf(1, { types: ['type-name', 'match-pairs'] }).map((q) => q.type);
    expect(count(types, 'type-name')).toBe(5);
    expect(count(types, 'match-pairs')).toBe(5);
    expect(() => roundOf(1, { types: [] })).toThrow();
  });

  it('com os tipos misturados, os países sorteados são distintos', () => {
    for (let seed = 1; seed <= 20; seed++) {
      expect(new Set(roundOf(seed, { size: 20 }).map((q) => q.answer.code)).size).toBe(20);
    }
  });

  it('pares: os mesmos 4 países nas duas colunas, com o sorteado e 2 ou mais da região dele', () => {
    let sameOrder = 0;
    const rounds = [1, 2, 3, 4, 5].flatMap(
      (seed) => roundOf(seed, { types: ['match-pairs'] }) as PairsQuestion[],
    );
    for (const q of rounds) {
      expect(new Set(codes(q.flags)).size).toBe(4);
      expect(codes(q.names).sort()).toEqual(codes(q.flags).sort());
      expect(codes(q.flags)).toContain(q.answer.code);
      const sameRegion = q.flags.filter((c) => c.region === q.answer.region);
      expect(sameRegion.length).toBeGreaterThanOrEqual(3);
      if (codes(q.flags).join() === codes(q.names).join()) sameOrder++;
    }
    expect(sameOrder).toBeLessThan(rounds.length / 2);
  });

  it('conjunto de 4: todos os tipos funcionam só com essas bandeiras', () => {
    const four = catalog.slice(0, 4);
    for (const type of QUESTION_TYPES) {
      const round = createMixedRound(four, seededRng(2), { size: 4, types: [type] });
      expect(round.map((q) => q.answer.code).sort()).toEqual(codes(four).sort());
      for (const q of round) {
        const shown =
          q.type === 'match-pairs' ? q.flags : q.type === 'type-name' ? four : q.options;
        expect(codes(shown).sort()).toEqual(codes(four).sort());
      }
    }
  });
});

function codes(list: readonly { code: string }[]): string[] {
  return list.map((c) => c.code);
}
