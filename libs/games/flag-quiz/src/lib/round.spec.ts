import { getCountries } from '@countries/countries';
import { createRound, type QuizCountry } from './round';
import { seededRng } from './rng';

const catalog = getCountries();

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
      { code: 'AQ', name: 'Antártida', region: 'Antártida' },
      { code: 'BR', name: 'Brasil', region: 'Américas' },
      { code: 'AR', name: 'Argentina', region: 'Américas' },
      { code: 'CL', name: 'Chile', region: 'Américas' },
      { code: 'PE', name: 'Peru', region: 'Américas' },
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
