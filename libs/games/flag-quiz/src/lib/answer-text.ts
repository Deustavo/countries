import { normalizeName } from '@countries/countries';
import type { QuizCountry } from './round';

/** Se o texto é o nome principal do país, sem contar maiúsculas, acentos e pontuação. */
export function isMainName(country: QuizCountry, text: string): boolean {
  return normalizeName(text) === normalizeName(country.name);
}

/** Se o texto é o nome principal ou um dos outros nomes do país. */
export function isAcceptedName(country: QuizCountry, text: string): boolean {
  const typed = normalizeName(text);
  return [country.name, ...(country.aliases ?? [])].some((name) => normalizeName(name) === typed);
}
