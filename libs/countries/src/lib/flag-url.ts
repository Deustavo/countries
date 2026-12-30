/**
 * Caminho público do SVG da bandeira, servido pelo próprio site. Fica fora de `countries.ts` para
 * que as telas usem a bandeira sem levar o catálogo inteiro para o navegador.
 */
export function flagUrl(code: string): string {
  return `/flags/${code.toLowerCase()}.svg`;
}
