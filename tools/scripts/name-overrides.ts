/**
 * Correções manuais dos nomes em pt-BR.
 *
 * Os nomes vêm de `Intl.DisplayNames('pt-BR')` (dados do ICU/CLDR). Quando o ICU
 * diverge do uso comum no Brasil — ou não cobre a entrada, como as nações do Reino
 * Unido — o nome definido aqui prevalece.
 */
export const nameOverrides: Record<string, string> = {
  AX: 'Ilhas Åland',
  BF: 'Burkina Faso',
  BH: 'Bahrein',
  CD: 'República Democrática do Congo',
  CX: 'Ilha do Natal',
  HK: 'Hong Kong',
  MM: 'Mianmar',
  MO: 'Macau',
  PS: 'Palestina',
  VA: 'Vaticano',
  // Nações constituintes do Reino Unido (sem nome no Intl)
  'GB-ENG': 'Inglaterra',
  'GB-SCT': 'Escócia',
  'GB-WLS': 'País de Gales',
  'GB-NIR': 'Irlanda do Norte',
};
