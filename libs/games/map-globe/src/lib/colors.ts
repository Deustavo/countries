/**
 * Cores do globo, iguais nos dois temas. Também as usa `tools/scripts/generate-globe.ts`, no
 * mapa-múndi do cartão: por isso este arquivo não importa nada.
 */
export const OCEAN = '#2b5f86';
export const BORDER = '#1d3346';
/** Cores dos países, como num mapa político: só separam os vizinhos. */
export const LAND = ['#e9d8a6', '#c9d6a0', '#e6b98f', '#b9cfc4', '#d9b8c4', '#d8cf8a'] as const;
/** Área sem dono definido, que não responde a toques. */
export const UNCLAIMED = '#b8b4a8';
export const HOVER = '#fff6d6';
/** Contorno grosso do país selecionado. */
export const SELECTED_OUTLINE = '#ffffff';
export const STATE_COLORS = {
  selected: '#6d3fd1',
  correct: '#1fa36f',
  wrong: '#d63a58',
} as const;

/** Situação de um país no mapa. */
export type AreaState = keyof typeof STATE_COLORS;
