import { foldAccents } from '@countries/countries';

/** Busca por nome que ignora maiúsculas e acentos ("sao" encontra "São Tomé e Príncipe"). */
export function matchesSearch(name: string, query: string): boolean {
  return foldAccents(name).includes(foldAccents(query.trim()));
}
