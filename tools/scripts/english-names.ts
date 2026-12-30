/**
 * Nomes comuns em inglês que o `world-countries` não traz, aceitos quando alguém escreve o nome
 * do país.
 *
 * O gerador já acrescenta sozinho o nome comum em inglês de cada entrada: aqui só entram os
 * outros ("USA") e os das entradas que não vêm de lá, como as nações do Reino Unido. Valem as
 * mesmas regras de `name-aliases.ts`: nada de repetir nomes nem variações de acento, maiúsculas ou
 * pontuação, e um nome que serve a dois países (ex.: "Congo") não pode entrar.
 */
export const englishNames: Record<string, string[]> = {
  AE: ['UAE'],
  BS: ['The Bahamas'],
  CC: ['Cocos Islands'],
  CD: ['Democratic Republic of the Congo'],
  CZ: ['Czech Republic'],
  GB: ['UK', 'Great Britain'],
  GM: ['The Gambia'],
  GS: ['South Georgia and the South Sandwich Islands'],
  KN: ['St Kitts and Nevis'],
  LC: ['St Lucia'],
  MM: ['Burma'],
  NL: ['Holland', 'The Netherlands'],
  SH: ['Saint Helena', 'St Helena'],
  SZ: ['Swaziland'],
  TF: ['French Southern Territories'],
  TL: ['East Timor'],
  US: ['USA', 'United States of America'],
  VA: ['Vatican', 'Holy See'],
  VC: ['St Vincent and the Grenadines'],
  VI: ['US Virgin Islands'],
  // Nações constituintes do Reino Unido (sem entrada no world-countries)
  'GB-ENG': ['England'],
  'GB-NIR': ['Northern Ireland'],
  'GB-SCT': ['Scotland'],
  'GB-WLS': ['Wales'],
};
