/**
 * Outros nomes comuns em português, aceitos quando alguém escreve o nome do país.
 *
 * Não repita o nome principal nem variações de acento, maiúsculas ou pontuação: a comparação
 * já as ignora. Um nome que serve a dois países (ex.: "Congo") não pode entrar. O gerador falha
 * se houver conflito ou se o código não existir no catálogo.
 */
export const nameAliases: Record<string, string[]> = {
  AE: ['Emirados'],
  BA: ['Bósnia'],
  BW: ['Botswana'],
  BY: ['Belarus'],
  CC: ['Ilhas Cocos'],
  CD: ['RD Congo', 'RDC', 'Congo-Kinshasa'],
  CG: ['Congo-Brazzaville'],
  CX: ['Ilha Christmas'],
  CZ: ['República Tcheca'],
  FK: ['Ilhas Falkland', 'Falkland'],
  GB: ['Grã-Bretanha'],
  KI: ['Kiribati'],
  MD: ['Moldova'],
  MK: ['Macedônia'],
  MM: ['Birmânia', 'Myanmar'],
  MW: ['Malawi'],
  NL: ['Holanda'],
  SG: ['Cingapura'],
  SZ: ['Suazilândia', 'Eswatini'],
  TM: ['Turquemenistão'],
  US: ['EUA', 'Estados Unidos da América'],
  VA: ['Cidade do Vaticano'],
  ZW: ['Zimbabwe'],
};
