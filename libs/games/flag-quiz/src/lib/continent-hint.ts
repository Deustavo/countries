import type { Region } from '@countries/countries';
import type { ImageTagContent } from '@countries/ui';
import { areLookalikes } from './lookalikes';
import type { Question, QuizCountry } from './round';

/** Sigla de cada continente, mostrada sobre a bandeira. */
export const REGION_TAGS: Record<Region, string> = {
  África: 'AF',
  Américas: 'AM',
  Antártida: 'AN',
  Ásia: 'AS',
  Europa: 'EU',
  Oceania: 'OC',
};

const FROM_REGION: Record<Region, string> = {
  África: 'da África',
  Américas: 'das Américas',
  Antártida: 'da Antártida',
  Ásia: 'da Ásia',
  Europa: 'da Europa',
  Oceania: 'da Oceania',
};

/** Países com que a bandeira pode ser confundida nesta pergunta. */
function confusable(question: Question, catalog: readonly QuizCountry[]): readonly QuizCountry[] {
  switch (question.type) {
    // Sem opções na tela, o jogador pode pensar em qualquer país, mesmo fora do conjunto.
    case 'type-name':
      return catalog;
    case 'match-pairs':
      return question.flags;
    default:
      return question.options;
  }
}

/**
 * Continente a mostrar na bandeira de `country`, só quando ele desempata: há uma parecida de outro
 * continente na pergunta ou, em "Escrever o nome", no catálogo.
 */
export function continentHint(
  country: QuizCountry,
  question: Question,
  catalog: readonly QuizCountry[],
): Region | undefined {
  const ambiguous = confusable(question, catalog).some(
    (other) => other.region !== country.region && areLookalikes(other.code, country.code),
  );
  return ambiguous ? country.region : undefined;
}

/** Sigla do continente e a dica do que ela significa, para `imageTag`. */
export function continentTag(hint: Region | undefined): ImageTagContent | undefined {
  if (!hint) return undefined;
  // "Américas" é o nome da região no catálogo; o continente é "América".
  const name = hint === 'Américas' ? 'América' : hint;
  return { text: REGION_TAGS[hint], tooltip: `Continente: ${name}` };
}

/** Nome acessível de uma bandeira, com o continente quando ela mostra a sigla. */
export function flagLabel(label: string, hint: Region | undefined): string {
  return hint ? `${label}, ${FROM_REGION[hint]}` : label;
}
