/**
 * Gera o catálogo de países e territórios usado pelos jogos.
 *
 *   npx nx run countries:generate
 *
 * Fontes (somente em tempo de geração):
 * - world-countries (ODbL): lista de códigos, região, sub-região, independência;
 * - Intl.DisplayNames('pt-BR') + name-overrides.ts: nomes em português do Brasil;
 * - name-aliases.ts: outros nomes aceitos para cada entrada;
 * - flag-icons (MIT): SVGs 4x3 das bandeiras.
 *
 * Saídas (versionadas):
 * - libs/countries/src/data/countries.json
 * - apps/web/public/flags/<código-minúsculo>.svg
 *
 * Bandeiras visualmente idênticas (mesma imagem renderizada) são removidas,
 * mantendo a entrada soberana. A saída é ordenada por código, então rodar de novo
 * sem mudar as fontes não produz diff.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeName } from '../../libs/countries/src/lib/normalize-name.ts';
import { nameAliases } from './name-aliases.ts';
import { nameOverrides } from './name-overrides.ts';

const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js') as typeof import('@resvg/resvg-js');

type SourceCountry = {
  cca2: string;
  independent: boolean | null;
  region: string;
  subregion: string;
};

type Country = {
  code: string;
  name: string;
  region: string;
  subregion: string;
  sovereign: boolean;
  aliases?: string[];
};

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const flagSourceDir = join(dirname(require.resolve('flag-icons/package.json')), 'flags/4x3');
const outJson = join(root, 'libs/countries/src/data/countries.json');
const outFlags = join(root, 'apps/web/public/flags');

/** Entradas com bandeira própria que não têm código ISO 3166-1. */
const extraEntries: (SourceCountry & { flag: string })[] = [
  {
    cca2: 'GB-ENG',
    flag: 'gb-eng',
    independent: false,
    region: 'Europe',
    subregion: 'Northern Europe',
  },
  {
    cca2: 'GB-SCT',
    flag: 'gb-sct',
    independent: false,
    region: 'Europe',
    subregion: 'Northern Europe',
  },
  {
    cca2: 'GB-WLS',
    flag: 'gb-wls',
    independent: false,
    region: 'Europe',
    subregion: 'Northern Europe',
  },
  {
    cca2: 'GB-NIR',
    flag: 'gb-nir',
    independent: false,
    region: 'Europe',
    subregion: 'Northern Europe',
  },
];

/**
 * Arquivo de bandeira diferente do código, quando o flag-icons usa outra imagem
 * para o código. `sh.svg` é a Union Jack; `sh-hl.svg` é a bandeira de Santa Helena.
 */
const flagFileOverrides: Record<string, string> = { SH: 'sh-hl' };

const regionNames: Record<string, string> = {
  Africa: 'África',
  Americas: 'Américas',
  Antarctic: 'Antártida',
  Asia: 'Ásia',
  Europe: 'Europa',
  Oceania: 'Oceania',
};

const subregionNames: Record<string, string> = {
  '': '',
  'Australia and New Zealand': 'Austrália e Nova Zelândia',
  Caribbean: 'Caribe',
  'Central America': 'América Central',
  'Central Asia': 'Ásia Central',
  'Central Europe': 'Europa Central',
  'Eastern Africa': 'África Oriental',
  'Eastern Asia': 'Ásia Oriental',
  'Eastern Europe': 'Europa Oriental',
  Melanesia: 'Melanésia',
  Micronesia: 'Micronésia',
  'Middle Africa': 'África Central',
  'North America': 'América do Norte',
  'Northern Africa': 'África do Norte',
  'Northern Europe': 'Europa do Norte',
  Polynesia: 'Polinésia',
  'South America': 'América do Sul',
  'South-Eastern Asia': 'Sudeste Asiático',
  'Southeast Europe': 'Sudeste Europeu',
  'Southern Africa': 'África Austral',
  'Southern Asia': 'Ásia Meridional',
  'Southern Europe': 'Europa Meridional',
  'Western Africa': 'África Ocidental',
  'Western Asia': 'Ásia Ocidental',
  'Western Europe': 'Europa Ocidental',
};

/** Diferença máxima por canal (0–255) para considerar duas bandeiras iguais (antisserrilhado). */
const PIXEL_TOLERANCE = 2;

function translate(map: Record<string, string>, key: string, kind: string): string {
  const value = map[key];
  if (value === undefined) throw new Error(`Sem tradução de ${kind}: "${key}"`);
  return value;
}

function render(svg: Buffer): Uint8Array {
  return new Resvg(svg, { fitTo: { mode: 'width', value: 64 } }).render().pixels;
}

function sameImage(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i] - b[i]) > PIXEL_TOLERANCE) return false;
  }
  return true;
}

/**
 * Acrescenta os outros nomes às entradas. Falha se um código não existir ou se, sem contar
 * maiúsculas, acentos e pontuação, um outro nome repetir qualquer nome do catálogo.
 */
function addAliases(countries: Country[]) {
  const byCode = new Map(countries.map((c) => [c.code, c]));
  const owners = new Map(countries.map((c) => [normalizeName(c.name), c]));
  for (const [code, aliases] of Object.entries(nameAliases)) {
    const country = byCode.get(code);
    if (!country) throw new Error(`Código inexistente em name-aliases.ts: ${code}`);
    for (const alias of aliases) {
      const key = normalizeName(alias);
      if (!key) throw new Error(`Outro nome vazio em name-aliases.ts: ${code}`);
      const owner = owners.get(key);
      if (owner) {
        throw new Error(
          `Outro nome em conflito: "${alias}" de ${code} (${country.name}) já é um nome de ${owner.code} (${owner.name})`,
        );
      }
      owners.set(key, country);
    }
    if (aliases.length > 0) country.aliases = aliases;
  }
}

function main() {
  const source = require('world-countries') as SourceCountry[];
  const displayNames = new Intl.DisplayNames('pt-BR', { type: 'region', fallback: 'none' });

  const entries = [
    ...source.map((c) => ({ ...c, flag: flagFileOverrides[c.cca2] ?? c.cca2.toLowerCase() })),
    ...extraEntries,
  ].sort((a, b) => a.cca2.localeCompare(b.cca2));

  const candidates = entries.map((c) => {
    const name = nameOverrides[c.cca2] ?? displayNames.of(c.cca2);
    if (!name) throw new Error(`Sem nome pt-BR para ${c.cca2}; adicione em name-overrides.ts`);
    const svg = readFileSync(join(flagSourceDir, `${c.flag}.svg`));
    const country: Country = {
      code: c.cca2,
      name,
      region: translate(regionNames, c.region, 'região'),
      subregion: translate(subregionNames, c.subregion, 'sub-região'),
      sovereign: c.independent === true,
    };
    return { country, svg, pixels: render(svg) };
  });

  // Remoção de bandeiras duplicadas: soberanos primeiro, depois por código.
  const byPriority = [...candidates].sort(
    (a, b) =>
      Number(b.country.sovereign) - Number(a.country.sovereign) ||
      a.country.code.localeCompare(b.country.code),
  );
  const kept: typeof candidates = [];
  const removed: string[] = [];
  for (const candidate of byPriority) {
    const twin = kept.find((k) => sameImage(k.pixels, candidate.pixels));
    if (twin) removed.push(`${candidate.country.code} (= ${twin.country.code})`);
    else kept.push(candidate);
  }
  kept.sort((a, b) => a.country.code.localeCompare(b.country.code));

  const names = new Set<string>();
  for (const { country } of kept) {
    if (names.has(country.name)) throw new Error(`Nome duplicado: ${country.name}`);
    names.add(country.name);
  }
  addAliases(kept.map((k) => k.country));

  writeFileSync(
    outJson,
    JSON.stringify(
      kept.map((k) => k.country),
      null,
      2,
    ) + '\n',
  );

  mkdirSync(outFlags, { recursive: true });
  for (const file of readdirSync(outFlags)) {
    if (file.endsWith('.svg')) rmSync(join(outFlags, file));
  }
  for (const { country, svg } of kept) {
    writeFileSync(join(outFlags, `${country.code.toLowerCase()}.svg`), svg);
  }

  console.log(
    `${kept.length} entradas geradas; removidas por bandeira duplicada: ${removed.join(', ')}`,
  );
}

main();
