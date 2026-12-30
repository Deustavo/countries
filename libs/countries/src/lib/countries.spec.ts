import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCountries, getCountry } from './countries';
import { flagUrl } from './flag-url';
import { normalizeName } from './normalize-name';

// Lista oficial dos 193 Estados-membros da ONU (independente da fonte de geração).
const UN_MEMBERS =
  `AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI
CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA
GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR
LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM
PK PW PA PG PY PE PH PL PT QA KR RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK
SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW`.split(
    /\s+/,
  );

const publicFlags = join(import.meta.dirname, '../../../../apps/web/public/flags');

describe('catálogo de países', () => {
  const countries = getCountries();

  it('a lista de referência tem 193 membros da ONU', () => {
    expect(new Set(UN_MEMBERS).size).toBe(193);
  });

  it('contém os 193 Estados-membros da ONU, todos soberanos', () => {
    const missing = UN_MEMBERS.filter((code) => !getCountry(code));
    expect(missing).toEqual([]);
    expect(UN_MEMBERS.every((code) => getCountry(code)?.sovereign)).toBe(true);
  });

  it('contém territórios e ilhas', () => {
    for (const code of ['AW', 'GL', 'FK', 'PR', 'FO', 'PF']) {
      expect(getCountry(code), code).toBeDefined();
    }
  });

  it('contém o Reino Unido e as suas nações constituintes', () => {
    expect(getCountry('GB')?.name).toBe('Reino Unido');
    expect(getCountry('GB-ENG')?.name).toBe('Inglaterra');
    expect(getCountry('GB-SCT')?.name).toBe('Escócia');
    expect(getCountry('GB-WLS')?.name).toBe('País de Gales');
    expect(getCountry('GB-NIR')?.name).toBe('Irlanda do Norte');
  });

  it('exclui territórios com bandeira idêntica à de outra entrada', () => {
    for (const code of ['BV', 'SJ', 'HM', 'UM', 'MF']) {
      expect(getCountry(code), code).toBeUndefined();
    }
  });

  it('usa nomes comuns no Brasil', () => {
    expect(getCountry('CZ')?.name).toBe('Tchéquia');
    expect(getCountry('FK')?.name).toBe('Ilhas Malvinas');
    expect(getCountry('CD')?.name).toBe('República Democrática do Congo');
  });

  it('tem códigos e nomes únicos e não vazios', () => {
    const codes = countries.map((c) => c.code);
    const names = countries.map((c) => c.name);
    expect(new Set(codes).size).toBe(countries.length);
    expect(new Set(names).size).toBe(countries.length);
    expect(names.every((n) => n.trim().length > 0)).toBe(true);
  });

  it('traz outros nomes comuns, e só em quem tem', () => {
    expect(getCountry('NL')?.aliases).toContain('Holanda');
    expect(getCountry('US')?.aliases).toContain('EUA');
    expect(getCountry('CZ')?.aliases).toContain('República Tcheca');
    expect(getCountry('AR')).toBeDefined();
    expect(getCountry('AR')).not.toHaveProperty('aliases');
  });

  it.each([
    ['DE', ['Germany']],
    ['BR', ['Brazil']],
    ['GB-SCT', ['Scotland']],
    ['US', ['United States', 'USA']],
    ['CZ', ['Czechia', 'Czech Republic']],
  ])('aceita os nomes em inglês de %s', (code, english) => {
    expect(getCountry(code)?.aliases).toEqual(expect.arrayContaining(english));
  });

  it('nenhum nome, principal ou não, serve a duas entradas', () => {
    const names = countries.flatMap((c) => [c.name, ...(c.aliases ?? [])]).map(normalizeName);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it('toda entrada tem região e indicação de soberania', () => {
    for (const c of countries) {
      expect(c.region, c.code).toBeTruthy();
      expect(typeof c.sovereign, c.code).toBe('boolean');
    }
  });

  it('todo SVG referenciado existe em apps/web/public/flags', () => {
    const missing = countries.filter(
      (c) => !existsSync(join(publicFlags, flagUrl(c.code).replace('/flags/', ''))),
    );
    expect(missing.map((c) => c.code)).toEqual([]);
  });

  it('getCountry não diferencia maiúsculas e flagUrl usa minúsculas', () => {
    expect(getCountry('br')?.name).toBe('Brasil');
    expect(flagUrl('GB-SCT')).toBe('/flags/gb-sct.svg');
  });
});
