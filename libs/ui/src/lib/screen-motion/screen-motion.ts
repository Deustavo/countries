/**
 * Movimento comum às telas do site: sobem ao abrir e, com `closing`, descem até sair da tela. O
 * ponto de partida da subida fica com quem usa (`motion-safe:starting:[translate:…]`). Parado, o
 * elemento não tem `translate`, que prenderia a ele os filhos `fixed`.
 */
export function screenMotion(closing = false): string {
  // `duration-*` também só com `motion-safe:`: sozinho, ele anima todas as propriedades.
  return closing
    ? '[translate:0_100%] motion-safe:transition-[translate] motion-safe:duration-300 motion-safe:ease-in'
    : 'motion-safe:transition-[translate] motion-safe:duration-500 motion-safe:ease-out';
}
