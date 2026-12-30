/**
 * Entrada leve, sem as telas do jogo: só a dificuldade guardada, para a página inicial não
 * carregar o jogo inteiro.
 */
export { browserStorage, loadDifficulty } from './lib/config-storage';
export { DIFFICULTY_LABELS } from './lib/difficulty';
export type { Difficulty } from './lib/difficulty';
