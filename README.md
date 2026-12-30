# Devorador de países

Jogos curtos, no estilo Duolingo, para aprender sobre os países do mundo. O primeiro
é **Bandeiras do mundo**: rodadas que misturam escolher o país, escolher a bandeira, escrever o
nome e ligar os pares, com feedback na hora. O catálogo tem 241 países, territórios
e as nações do Reino Unido, com nomes em português do Brasil.

## Como rodar

Requisitos: Node 24 e npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Script                         | O que faz                                                                  |
| ------------------------------ | -------------------------------------------------------------------------- |
| `npm run dev`                  | Site em modo desenvolvimento (`nx dev web`)                                |
| `npm run build`                | Build de produção do site                                                  |
| `npm run lint`                 | ESLint em todos os projetos (inclui as regras de fronteira entre libs)     |
| `npm run test`                 | Testes unitários (Vitest)                                                  |
| `npm run e2e`                  | Testes ponta a ponta (Playwright)                                          |
| `npm run storybook`            | Storybook com o design system e as telas dos jogos (http://localhost:6006) |
| `npm run test:storybook`       | Roda as stories no Chromium, com checagem de acessibilidade                |
| `npm run test:storybook:light` | O mesmo, no tema claro (o padrão é o escuro)                               |
| `npm run generate:countries`   | Regenera o catálogo de países e os SVGs das bandeiras                      |
| `npm run check`                | Lint, testes, build e e2e: tudo o que precisa passar antes de entregar     |

Antes do primeiro `e2e` ou `test:storybook`: `npx playwright install chromium`.

## Estrutura

Monorepo [Nx](https://nx.dev):

- `apps/web`: site Next.js
- `apps/web-e2e`: testes Playwright
- `libs/ui`: design system (Storybook)
- `libs/countries`: catálogo de países e bandeiras
- `libs/games/flag-quiz`: jogo de bandeiras

Convenções, arquitetura e o passo a passo para criar um novo jogo estão em
[AGENTS.md](AGENTS.md) e nos `AGENTS.md` de cada projeto.

## Atribuições

- **Bandeiras:** [flag-icons](https://github.com/lipis/flag-icons), de Panayiotis
  Lipiridis e colaboradores, sob licença MIT. Os SVGs são copiados para
  `apps/web/public/flags/`.
- **Metadados dos países:** [world-countries](https://github.com/mledoze/countries),
  de Mohammed Le Doze, sob a [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  Usado na geração do catálogo (códigos, região, independência, nomes em inglês).
- **Nomes em português:** dados [Unicode CLDR](https://cldr.unicode.org/), via
  `Intl.DisplayNames`, sob a [licença Unicode](https://www.unicode.org/license.txt),
  com correções manuais.
- **Fontes:** [Fredoka](https://fonts.google.com/specimen/Fredoka) e
  [Cousine](https://fonts.google.com/specimen/Cousine), sob a SIL Open Font License 1.1,
  via `@fontsource-variable/fredoka` e `@fontsource/cousine`.
