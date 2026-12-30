import { getCountries } from '@countries/countries';

/** Catálogo do jogo de bandeiras: só o necessário para o jogo vai ao cliente. */
export function getFlagQuizCatalog() {
  return getCountries().map(({ code, name, aliases, region, sovereign }) => ({
    code,
    name,
    aliases,
    region,
    sovereign,
  }));
}
