/** Até este tamanho, o nome inteiro fica em uma linha; acima dele, quebra entre as palavras. */
const ONE_LINE_CHARS = 14;

export function isLongName(name: string): boolean {
  return name.length > ONE_LINE_CHARS;
}

/** Quantos caracteres precisam caber em uma linha: o nome curto inteiro ou a maior palavra. */
export function fittedChars(name: string): number {
  if (!isLongName(name)) return name.length;
  return Math.max(...name.split(/\s+/).map((word) => word.length));
}
