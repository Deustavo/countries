/** Tira acentos e maiúsculas: "São Tomé" → "sao tome". Mantém pontuação e espaços. */
export function foldAccents(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
}

/**
 * Forma de comparar nomes de países sem diferenciar maiúsculas, acentos, pontuação, hífens
 * nem espaços a mais: "Guiné-Bissau" e " guine  bissau" → "guine bissau".
 */
export function normalizeName(text: string): string {
  return foldAccents(text)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
