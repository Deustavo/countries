# Devorador de países — site de jogos educativos sobre países

Site em pt-BR com jogos curtos no estilo Duolingo para aprender sobre os países do
mundo. O primeiro jogo é **Bandeiras do mundo**: rodadas que misturam escolher o país, escolher a
bandeira, escrever o nome e ligar os pares. O segundo é **Países no mapa**: encontrar cada país num globo 3D.
Os dois também têm modo online: duas pessoas respondem às mesmas perguntas, em até 2 minutos.

Este arquivo é a fonte das convenções para agentes e pessoas. Cada projeto tem o
seu `AGENTS.md` com os detalhes; leia o do projeto antes de mexer nele.

## Mapa de projetos

| Projeto Nx  | Pasta                  | Tag             | O que é                                                                      | Detalhes                                                         |
| ----------- | ---------------------- | --------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `web`       | `apps/web`             | `type:app`      | Next.js (App Router): rotas, layout, registro de jogos                       | [apps/web/AGENTS.md](apps/web/AGENTS.md)                         |
| `web-e2e`   | `apps/web-e2e`         | `type:e2e`      | Testes Playwright do fluxo completo                                          | —                                                                |
| `ui`        | `libs/ui`              | `type:ui`       | Design system + Storybook (único, carrega também `libs/games/*`)             | [libs/ui/AGENTS.md](libs/ui/AGENTS.md)                           |
| `countries` | `libs/countries`       | `type:data`     | Catálogo gerado de países/bandeiras + helpers                                | [libs/countries/AGENTS.md](libs/countries/AGENTS.md)             |
| `game-kit`  | `libs/games/game-kit`  | `type:game-kit` | O que os jogos têm em comum: conjunto, níveis, gravação, configuração, folha | [libs/games/game-kit/AGENTS.md](libs/games/game-kit/AGENTS.md)   |
| `flag-quiz` | `libs/games/flag-quiz` | `type:feature`  | Lógica pura + tela do jogo de bandeiras (modelo para novos jogos)            | [libs/games/flag-quiz/AGENTS.md](libs/games/flag-quiz/AGENTS.md) |
| `map-globe` | `libs/games/map-globe` | `type:feature`  | Lógica pura + tela do jogo do globo 3D (three.js)                            | [libs/games/map-globe/AGENTS.md](libs/games/map-globe/AGENTS.md) |

O modo online dos dois jogos usa uma API que fica em outro repositório, `countries-api`, na pasta ao lado
(`../countries-api`), com o próprio `AGENTS.md`. Cada jogo tem a sua fila (`/queue/flags` e `/queue/map`). A
API copia daqui, com `npm run sync:game` (lista em `tools/sync-game.mjs`, lá), o catálogo, as regras de
cada jogo e o contrato das mensagens: o comum (`game-kit/src/lib/online/protocol.ts`) e o de cada jogo. O
que é comum a todas as partidas está em "Modo online" de `libs/games/game-kit/AGENTS.md`; o que cada jogo
copia, na mesma seção de `libs/games/flag-quiz/AGENTS.md` e de `libs/games/map-globe/AGENTS.md`. Mudou um
arquivo copiado? Rode `npm run sync:game` e `npm run check` no `countries-api`.

Outras pastas: `tools/scripts/` (geradores do catálogo e dos mapas), `openspec/` (specs e mudanças).

Imports entre projetos usam os aliases do `tsconfig.base.json`: `@countries/ui`,
`@countries/countries`, `@countries/game-kit`, `@countries/flag-quiz` e `@countries/map-globe`. Sem as
telas, para a página inicial: `@countries/game-kit/settings` e `/difficulty` de cada jogo. Do modo online,
em entradas próprias para o jogo sozinho não o carregar: `@countries/game-kit/online` (o comum),
`@countries/game-kit/online/protocol` (só o contrato), `@countries/game-kit/online/players` (quantos estão
online, leve, para a página inicial), `@countries/game-kit/online/testing` (a API falsa, para testes e
stories), `@countries/flag-quiz/online` e `@countries/map-globe/online`.

## Regras de dependência

O `@nx/enforce-module-boundaries` (em `eslint.config.mjs`) faz o lint falhar se
estas regras forem quebradas:

```
type:app      → type:feature, type:game-kit, type:ui, type:data
type:feature  → type:game-kit, type:ui, type:data   (um jogo não importa outro)
type:game-kit → type:ui, type:data
type:ui       → (nada interno)   componentes sem lógica de domínio
type:data     → (nada interno)
type:e2e      → type:data
```

Novo jogo = nova lib `libs/games/<nome>` (`type:feature`) + entrada em
`apps/web/src/games.ts` + rota `apps/web/src/app/jogos/<slug>`.

## Stack

Nx 24 · npm workspaces · Next.js 16 · React 19 · TypeScript (estrito) ·
Tailwind CSS v4 · three.js · Vitest + Testing Library · Storybook 11 (React + Vite, a11y) ·
Playwright · ESLint (flat config) · Prettier.

## Comandos

```bash
npm install                     # instala tudo (Node 24)

npx nx dev web                  # site em http://localhost:3000
npx nx storybook ui             # Storybook em http://localhost:6006

npx nx run-many -t lint         # lint de todos os projetos
npx nx run-many -t test         # testes unitários (Vitest)
npx nx build web                # build de produção
npx nx e2e web-e2e              # Playwright (sobe o dev server)
npm run e2e:online              # partidas de verdade, com a API de ../countries-api
npx nx test-storybook ui        # roda as stories no Chromium, com checagem de a11y
npm run test:storybook:light    # o mesmo, no tema claro (o padrão é o escuro)
npx nx build-storybook ui       # Storybook estático

npx nx run countries:generate   # regenera catálogo + SVGs das bandeiras
npx nx run map-globe:generate   # regenera os mapas do globo e do cartão
npx nx graph                    # grafo de dependências entre projetos
```

Atalhos npm: `npm run dev | build | lint | test | e2e | storybook | check`.
Antes do primeiro `e2e` ou `test-storybook`, rode `npx playwright install chromium`.

## Convenções

- **Idioma:** todo texto de interface, documentação e artefatos OpenSpec em pt-BR.
  Código (identificadores) em inglês.
- **Lógica pura separada da UI;** aleatoriedade injetável (`rng`) para testes
  determinísticos. Veja `libs/games/game-kit/AGENTS.md` e `libs/games/flag-quiz/AGENTS.md`.
- **Componentes de UI:** genéricos, com story para cada variação e teste. Veja
  `libs/ui/AGENTS.md`.
- **Acessibilidade:** elementos nativos, nome acessível, operável por teclado,
  `motion-safe:`/`motion-reduce:` nas animações, contraste ≥ 4.5:1.
- **Arquivos gerados** (`libs/countries/src/data/countries.json`,
  `apps/web/public/flags/*.svg`) são versionados e só mudam via
  `npx nx run countries:generate`. Os de `apps/web/public/globe/`, só via
  `npx nx run map-globe:generate`.
- Formatação: Prettier (`.prettierrc`), `.editorconfig`. Exports nomeados; sem
  `export default`, exceto onde o framework exige (páginas Next, configs, stories).

## Fluxo de trabalho (OpenSpec)

Mudanças de comportamento passam pelo OpenSpec (`openspec/`):

1. **propose:** cria `openspec/changes/<nome>/` com `proposal.md`, `design.md`,
   `specs/` (deltas) e `tasks.md`. Skill: `openspec-propose`.
2. **apply:** implementa as tarefas de `tasks.md`, marcando `- [x]` cada uma ao
   concluir. Skill: `openspec-apply-change`.
3. **archive:** com tudo pronto e verificado, arquiva a mudança e incorpora os
   deltas em `openspec/specs/`. Skill: `openspec-archive-change`.

**Tech lead e subagentes.** Todo `tasks.md` começa com a seção "Execução": ondas de frentes paralelas,
cada uma com as suas tarefas e os arquivos que só ela muda. Quem aplica a mudança é o tech lead: roda cada
onda disparando juntos um subagente `openspec-worker` (`.claude/agents/`) por frente, integra, verifica e
só então marca as tarefas. Publicar, arquivar e o que depende do usuário ficam com o tech lead. As regras
estão em `openspec/config.yaml` (`rules.tasks` e `operations.apply`).

```bash
openspec list                         # mudanças ativas
openspec status --change <nome>
openspec validate <nome> --strict
```

## Definição de pronto

Uma tarefa ou mudança só está pronta quando:

- [ ] o comportamento das specs está implementado (sem "deixar para depois" calado);
- [ ] `npx nx run-many -t lint test build` passa;
- [ ] `npx nx e2e web-e2e` passa, e fluxos novos de usuário têm teste e2e;
- [ ] mudança no modo online ou em arquivo copiado pela API: `npm run e2e:online` passa, e a API foi
      sincronizada (`npm run sync:game`, em `countries-api`);
- [ ] componentes novos de UI têm story para cada variação, e `npx nx test-storybook ui` e
      `npm run test:storybook:light` passam (tema escuro e claro);
- [ ] o `AGENTS.md` afetado está atualizado (comandos, passos, regras);
- [ ] `openspec validate <nome> --strict` passa e as tarefas estão marcadas em `tasks.md`.
