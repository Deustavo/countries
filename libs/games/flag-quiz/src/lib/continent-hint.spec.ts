import { getCountries, getCountry } from '@countries/countries';
import { REGIONS } from '@countries/game-kit';
import { continentHint, continentTag, flagLabel, REGION_TAGS } from './continent-hint';
import type { Question, QuizCountry } from './round';

const catalog = getCountries();
const country = (code: string): QuizCountry => {
  const found = getCountry(code);
  if (!found) throw new Error(`fora do catálogo: ${code}`);
  return found;
};

/** Pergunta com os países dados; o primeiro é a resposta. */
function ask(type: Question['type'], ...codes: string[]): Question {
  const countries = codes.map(country);
  const [answer] = countries;
  if (type === 'type-name') return { type, answer };
  if (type === 'match-pairs') return { type, answer, flags: countries, names: countries };
  return { type, answer, options: countries };
}

/** Sigla da bandeira de `code` na pergunta. */
function tag(code: string, question: Question) {
  const region = continentHint(country(code), question, catalog);
  return region && REGION_TAGS[region];
}

describe('continentHint', () => {
  it('escrever o nome: a Romênia, parecida com o Chade, traz "EU"', () => {
    expect(tag('RO', ask('type-name', 'RO'))).toBe('EU');
    expect(tag('TD', ask('type-name', 'TD'))).toBe('AF');
  });

  it('escrever o nome: a Austrália só tem parecidas no mesmo continente', () => {
    expect(tag('AU', ask('type-name', 'AU'))).toBeUndefined();
  });

  it('escrever o nome: o Japão não tem parecida', () => {
    expect(tag('JP', ask('type-name', 'JP'))).toBeUndefined();
  });

  it('escolher a bandeira: sem o Chade entre as opções, a Romênia não traz sigla', () => {
    expect(tag('RO', ask('name-to-flag', 'RO', 'FR', 'BR', 'JP'))).toBeUndefined();
  });

  it.each(['name-to-flag', 'match-pairs'] as const)(
    '%s: Romênia e Chade juntos trazem "EU" e "AF", e os outros não trazem sigla',
    (type) => {
      const question = ask(type, 'BR', 'RO', 'TD', 'JP');
      expect(['RO', 'TD', 'BR', 'JP'].map((code) => tag(code, question))).toEqual([
        'EU',
        'AF',
        undefined,
        undefined,
      ]);
    },
  );

  it('escolher o país: com o Chade entre os nomes, a Romênia traz "EU"', () => {
    expect(tag('RO', ask('flag-to-name', 'RO', 'TD', 'BR', 'JP'))).toBe('EU');
  });

  it('parecidas com detalhe, do mesmo continente, não trazem sigla na mesma pergunta', () => {
    expect(tag('AU', ask('name-to-flag', 'AU', 'NZ', 'BR', 'JP'))).toBeUndefined();
  });
});

describe('siglas e nome acessível', () => {
  it('cada continente tem a sua sigla', () => {
    expect(REGIONS.map((region) => REGION_TAGS[region]).sort()).toEqual([
      'AF',
      'AM',
      'AN',
      'AS',
      'EU',
      'OC',
    ]);
  });

  it('a dica diz o continente por extenso', () => {
    expect(continentTag('Américas')).toEqual({ text: 'AM', tooltip: 'Continente: América' });
    expect(continentTag('Europa')).toEqual({ text: 'EU', tooltip: 'Continente: Europa' });
    expect(continentTag(undefined)).toBeUndefined();
  });

  it('o continente entra por extenso só quando há sigla', () => {
    expect(flagLabel('Bandeira 1', 'Américas')).toBe('Bandeira 1, das Américas');
    expect(flagLabel('Bandeira 1', undefined)).toBe('Bandeira 1');
  });
});
