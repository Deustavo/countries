# Devorador de países

Jogos curtos, no estilo Duolingo, para aprender sobre os países do mundo. O primeiro
é **Bandeiras do mundo**: rodadas que misturam escolher o país, escolher a bandeira, escrever o
nome e ligar os pares, com feedback na hora. O segundo é **Países no mapa**: encontrar cada país num
globo 3D que gira e dá zoom. Os dois também podem ser jogados online, contra outra pessoa. O catálogo tem 241 países, territórios
e as nações do Reino Unido, com nomes em português do Brasil.

## Como rodar

Requisitos: Node 24 e npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Para jogar online em desenvolvimento, rode também a API, do repositório `countries-api`, na pasta ao lado
(`../countries-api`: `npm ci`, `cp .dev.vars.example .dev.vars` e `npm run dev`), e abra "Jogar online" do
mesmo jogo em duas abas. O site procura a API em `http://localhost:8787` (`.env.development`). Cada jogo tem
a sua fila: uma busca de "Bandeiras do mundo" não encontra uma de "Países no mapa". Sem a API rodando, o botão
"Jogar online" fica desabilitado, com "Servidor offline"; quando ela volta, ele se reativa em uns 20 segundos.

## Scripts

| Script                          | O que faz                                                                  |
| ------------------------------- | -------------------------------------------------------------------------- |
| `npm run dev`                   | Site em modo desenvolvimento (`nx dev web`)                                |
| `npm run build`                 | Build de produção do site                                                  |
| `npm run lint`                  | ESLint em todos os projetos (inclui as regras de fronteira entre libs)     |
| `npm run test`                  | Testes unitários (Vitest)                                                  |
| `npm run e2e`                   | Testes ponta a ponta (Playwright)                                          |
| `npm run e2e:online`            | Partidas online de verdade, com a API de `../countries-api`                |
| `npm run storybook`             | Storybook com o design system e as telas dos jogos (http://localhost:6006) |
| `npm run test:storybook`        | Roda as stories no Chromium, com checagem de acessibilidade                |
| `npm run test:storybook:light`  | O mesmo, no tema claro (o padrão é o escuro)                               |
| `npm run generate:countries`    | Regenera o catálogo de países e os SVGs das bandeiras                      |
| `npx nx run map-globe:generate` | Regenera o mapa do globo e o do cartão da página inicial                   |
| `npm run check`                 | Lint, testes, build e e2e: tudo o que precisa passar antes de entregar     |

Antes do primeiro `e2e` ou `test:storybook`: `npx playwright install chromium`.

## Estrutura

Monorepo [Nx](https://nx.dev):

- `apps/web`: site Next.js
- `apps/web-e2e`: testes Playwright
- `libs/ui`: design system (Storybook)
- `libs/countries`: catálogo de países e bandeiras
- `libs/games/game-kit`: o que os jogos têm em comum
- `libs/games/flag-quiz`: jogo de bandeiras
- `libs/games/map-globe`: jogo do globo

Convenções, arquitetura e o passo a passo para criar um novo jogo estão em
[AGENTS.md](AGENTS.md) e nos `AGENTS.md` de cada projeto.

## Atribuições

- **Bandeiras:** [flag-icons](https://github.com/lipis/flag-icons), de Panayiotis
  Lipiridis e colaboradores, sob licença MIT. Os SVGs são copiados para
  `apps/web/public/flags/`.
- **Metadados dos países:** [world-countries](https://github.com/mledoze/countries),
  de Mohammed Le Doze, sob a [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  Usado na geração do catálogo (códigos, região, independência, nomes em inglês) e do mapa do globo
  (códigos e a posição das ilhas sem contorno).
- **Mapa do mundo:** contornos do [Natural Earth](https://www.naturalearthdata.com/), em domínio
  público, via [world-atlas](https://github.com/topojson/world-atlas), sob licença ISC. Os arquivos
  gerados ficam em `apps/web/public/globe/`.
- **Nomes em português:** dados [Unicode CLDR](https://cldr.unicode.org/), via
  `Intl.DisplayNames`, sob a [licença Unicode](https://www.unicode.org/license.txt),
  com correções manuais.
- **Fontes:** [Fredoka](https://fonts.google.com/specimen/Fredoka) e
  [Cousine](https://fonts.google.com/specimen/Cousine), sob a SIL Open Font License 1.1,
  via `@fontsource-variable/fredoka` e `@fontsource/cousine`.
