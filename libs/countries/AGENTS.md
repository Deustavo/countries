# libs/countries — catálogo de países e bandeiras

Tag Nx: `type:data`. Não importa nenhuma outra lib do workspace.

Fonte de verdade única com os países e territórios usados pelos jogos. Exporta:

- `type Country = { code; name; aliases?; region; subregion; sovereign }`
- `getCountries()` — todas as entradas, ordenadas por código
- `getCountry(code)` — busca por código (sem diferenciar maiúsculas)
- `flagUrl(code)` — caminho público do SVG (`/flags/<código-minúsculo>.svg`)
  Fica em arquivo próprio: o que as telas importam não pode depender de `countries.json`, ou o
  catálogo inteiro vai para o navegador. As telas recebem os países do servidor, por props
- `normalizeName(text)` — forma de comparar nomes sem maiúsculas, acentos, pontuação nem
  espaços a mais; o gerador e os jogos usam a mesma
- `foldAccents(text)` — só tira acentos e maiúsculas (para buscas por trecho)

## Arquivos gerados — não edite à mão

- `src/data/countries.json`
- `apps/web/public/flags/*.svg`

Os dois são gerados por `tools/scripts/generate-countries.ts` e **versionados**.
Toda mudança passa pelo script, e depois se regenera.

## Como regenerar

```bash
npx nx run countries:generate
npx nx test countries
```

A saída é determinística (ordenada por código): rodar de novo sem mudar as fontes
não gera diff no git. Se gerar, algo nas fontes mudou (por exemplo, a versão do
`world-countries`, do `flag-icons` ou do ICU do Node).

## Como corrigir um nome

Os nomes vêm de `Intl.DisplayNames('pt-BR', { type: 'region' })`. Quando o nome do
ICU não é o usado no Brasil, adicione o código em
`tools/scripts/name-overrides.ts`:

```ts
export const nameOverrides: Record<string, string> = {
  MM: 'Mianmar', // ICU: "Mianmar (Birmânia)"
};
```

Regenere e rode os testes. O script falha se dois nomes ficarem iguais.

## Como acrescentar um outro nome

`aliases` traz outros nomes comuns, em português ou em inglês ("Holanda" e "Netherlands" para
Países Baixos), aceitos quando o jogador escreve o nome. O gerador junta três fontes:

1. `tools/scripts/name-aliases.ts`: outros nomes em português;
2. `name.common` do `world-countries`: o nome em inglês de cada entrada, automático;
3. `tools/scripts/english-names.ts`: outros nomes em inglês ("USA") e os das entradas que o
   `world-countries` não tem (nações do Reino Unido).

Para acrescentar um, ponha o nome no código dele, no arquivo do idioma:

```ts
export const nameAliases: Record<string, string[]> = {
  NL: ['Holanda'],
};
```

```ts
export const englishNames: Record<string, string[]> = {
  NL: ['Holland', 'The Netherlands'], // "Netherlands" já vem do world-countries
};
```

Regenere e rode os testes. Variações de acento, maiúsculas e pontuação já são aceitas: não as
liste. O script falha, com o nome e as duas entradas, se um outro nome repetir qualquer nome do
catálogo (ex.: "Irlanda" em `GB-NIR`), se o código não existir ou se uma entrada ficar sem nome em
inglês. Só o nome automático que a própria entrada já aceita ("Argentina") é ignorado, sem falhar.
Um nome que serve a dois países, como "Congo", não entra.

## Como adicionar uma entrada sem código ISO 3166-1

Exemplo: as nações do Reino Unido (`GB-ENG`, `GB-SCT`, `GB-WLS`, `GB-NIR`).

1. Confirme que o `flag-icons` tem o SVG em `node_modules/flag-icons/flags/4x3/`.
2. Adicione um item em `extraEntries` em `tools/scripts/generate-countries.ts`, com
   `cca2` (código ISO 3166-2), `flag` (nome do arquivo sem `.svg`), `independent`,
   `region` e `subregion` (em inglês, como no `world-countries`).
3. Adicione o nome pt-BR em `name-overrides.ts`, porque o `Intl` não cobre subdivisões, e o nome
   em inglês em `english-names.ts`.
4. Regenere e acrescente a entrada ao teste em `src/lib/countries.spec.ts`.

Se o `flag-icons` usar para um código uma imagem que não é a bandeira dele,
aponte para o arquivo certo em `flagFileOverrides`. Exemplo: `SH` usa `sh-hl.svg`
(Santa Helena), porque `sh.svg` é a bandeira do Reino Unido.

## Bandeiras duplicadas

O script renderiza cada SVG (com `@resvg/resvg-js`) e compara os pixels. Entradas
com a mesma imagem (diferença de no máximo 2 por canal, para tolerar o
antisserrilhado) são agrupadas, e fica só a soberana (ou, se nenhuma for, a de
menor código). Hoje isso remove `BL`, `BQ`, `BV`, `GF`, `GP`, `HM`, `MF`, `PM`,
`RE`, `SJ`, `UM`, `WF` e `YT`; o script lista as removidas ao terminar.

Bandeiras parecidas mas diferentes (Chade/Romênia, Indonésia/Mônaco) ficam: fazem
parte do desafio.

## Ressalvas

- **Irlanda do Norte (`GB-NIR`):** não tem bandeira oficial atual. O `flag-icons`
  usa a Ulster Banner (1953–1972), que é politicamente sensível. Ela foi mantida
  por ser a mais associada à região. Para trocar ou remover, mexa na entrada em
  `extraEntries`.
- **Kosovo (`XK`):** o código é de uso provisório (não atribuído oficialmente pela
  ISO), mas vem no `world-countries` e foi mantido.
- **Soberania:** vem do campo `independent` do `world-countries`. O Vaticano é
  soberano, mas é observador na ONU, não membro.

## Licenças das fontes

- [`flag-icons`](https://github.com/lipis/flag-icons) — MIT. Os SVGs são copiados para o site.
- [`world-countries`](https://github.com/mledoze/countries) — ODbL. Usado só na
  geração (códigos, região, independência, nomes em inglês). A atribuição está no `README.md` da raiz.
- Nomes: dados CLDR via ICU do Node (`Intl.DisplayNames`) — licença Unicode.
