import { getCountries } from '@countries/countries';
import { globeCatalog } from '@countries/map-globe';

/** Catálogo do jogo do mapa: só o necessário para o jogo vai ao cliente. */
export function getMapGlobeCatalog() {
  return globeCatalog(getCountries()).map(({ code, name, region, sovereign }) => ({
    code,
    name,
    region,
    sovereign,
  }));
}
