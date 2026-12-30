import data from '../data/countries.json' with { type: 'json' };

export type Region = 'África' | 'Américas' | 'Antártida' | 'Ásia' | 'Europa' | 'Oceania';

export type Country = {
  /** ISO 3166-1 alfa-2 (ex.: `BR`) ou ISO 3166-2 para as nações do Reino Unido (ex.: `GB-SCT`). */
  code: string;
  /** Nome em português do Brasil. */
  name: string;
  /**
   * Outros nomes comuns, em português ou em inglês (ex.: "Holanda", "Netherlands"); ausente quando
   * não há nenhum.
   */
  aliases?: string[];
  region: Region;
  /** Sub-região em pt-BR; vazio na Antártida. */
  subregion: string;
  /** Estado soberano (independente). */
  sovereign: boolean;
};

const countries = data as Country[];
const byCode = new Map(countries.map((c) => [c.code, c]));

/** Todos os países e territórios do catálogo, ordenados por código. */
export function getCountries(): readonly Country[] {
  return countries;
}

export function getCountry(code: string): Country | undefined {
  return byCode.get(code.toUpperCase());
}

/** Caminho público do SVG da bandeira, servido pelo próprio site. */
export function flagUrl(code: string): string {
  return `/flags/${code.toLowerCase()}.svg`;
}
