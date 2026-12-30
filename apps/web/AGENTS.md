# apps/web — site (Next.js, App Router)

Tag Nx: `type:app`. Pode importar `type:feature` (jogos), `type:ui` e `type:data`.

O app só **compõe**: rotas, metadados, layout e o registro de jogos. Regra de jogo,
componentes visuais e dados ficam nas libs.

| Fica no app                                                   | Fica nas libs                                     |
| ------------------------------------------------------------- | ------------------------------------------------- |
| Rotas (`src/app/**/page.tsx`), `layout.tsx`, metadados        | Lógica e tela de cada jogo (`libs/games/<nome>`)  |
| Registro de jogos (`src/games.ts`)                            | Componentes visuais (`libs/ui`)                   |
| CSS de entrada (`src/app/global.css`)                         | Tokens de design (`libs/ui/src/styles/theme.css`) |
| Arquivos estáticos (`public/`) — as bandeiras são **geradas** | Catálogo de países (`libs/countries`)             |

## Rotas

| Rota                          | Arquivo                                       | O que faz                                                                                                |
| ----------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/`                           | `src/app/page.tsx`                            | Capa do site: título e um `GameCard` por item de `games`, com "Jogar" e, se `configurable`, a engrenagem |
| `/jogos/bandeiras`            | `src/app/jogos/bandeiras/page.tsx`            | `FlagQuizScreen` com `startAt="round"`: começa direto uma rodada com a última configuração guardada      |
| `/jogos/bandeiras/configurar` | `src/app/jogos/bandeiras/configurar/page.tsx` | `FlagQuizScreen` com `startAt="setup"`: abre na configuração da rodada                                   |

- As duas usam `FlagQuizScreen` (`src/flag-quiz-screen.tsx`). "Começar" e "Mudar configuração"
  trocam de tela sem carregar outra página, e ele põe no navegador o endereço e o título da rota
  da tela aberta (`history.replaceState`).
- As duas rotas do jogo são estáticas e usam o mesmo catálogo reduzido (`code`, `name`,
  `aliases`, `region`, `sovereign`), montado em `src/app/jogos/bandeiras/catalog.ts`.
- Páginas são Server Components; a tela do jogo é um Client Component que vem da lib.
- Server Component → Client Component: só props serializáveis (dados, strings).
  Por isso o jogo recebe `catalog` e `exitHref`, e não funções ou `<Link>`.
- `layout.tsx` declara `lang="pt-BR"`. Todos os textos visíveis ficam em pt-BR.
- O nome do site, "Devorador de países", fica em `siteName` (`src/site.ts`); o `layout.tsx` o acrescenta ao
  título de cada página (`title.template`). As páginas declaram só o próprio título. O `<h1>` da
  página inicial repete o nome.
- O ícone do site é `src/app/icon.svg`. `favicon.ico` (16, 32 e 48 px) e `apple-icon.png` (180 px,
  sem cantos arredondados), na mesma pasta, são cópias dele: mudou o SVG, gere os dois de novo.
- `public/flags/*.svg` é gerado por `npx nx run countries:generate`: não edite à mão.

## Capa e papel

- A página inicial é a **capa** do passaporte: usa os tokens direto sobre o fundo do site. As
  telas de jogo ficam sobre o **papel** (`Paper`, de `@countries/ui`), que vem da lib do jogo.
  As regras das duas superfícies estão em `libs/ui/AGENTS.md`.
- O título (`<h1>`) fica no cabeçalho, ao lado do botão de tema. Abaixo vêm a frase de introdução e
  os jogos, em uma grade: cartões quadrados, dois por linha
  (um no celular), com a ilustração em cima, o texto no meio e os botões embaixo. O cabeçalho e o conteúdo usam o mesmo `container` de `page.tsx`: não dê margens
  próprias a um deles.
- **Entrada e saída:** a página inicial se move como a folha do jogo (`screenMotion`, de
  `@countries/ui`). Ao abrir, cada elemento sobe um pouco depois do anterior (`rise` e `riseOrder`,
  em `page.tsx`): dê os dois a todo elemento novo. Ao sair, `HomeScreen` (`src/home-screen.tsx`)
  desce inteira e só depois navega: nos links para outras páginas, use `LeaveLink`, e não `Link`.
  Com movimento reduzido, tudo é imediato. Nos testes e2e, espere `homeOpened(page)` antes de medir.
- A ilustração do cartão é montada em `page.tsx`: as 4 `previewFlags` em grade 2×2 sobre o
  brasão (`Guilloche` com `variant="crest"`). O `GameCard` já a esconde de leitores de tela.
- A página inicial cabe em 1000×1000 sem rolagem vertical, e nenhuma página tem rolagem
  horizontal em 320 px. `apps/web-e2e/src/layout.spec.ts` confere.

## Tema

O site inicia no **escuro**; o usuário troca pelo botão "Tema escuro" da página inicial, e a
escolha fica no `localStorage`, na chave `countries:theme`. A lógica está em `@countries/ui`.

- `src/app/layout.tsx` envia `data-theme="dark"` e um script inline no `<head>`, que aplica o
  tema guardado antes da primeira pintura. Não leia o tema no servidor (cookies): as
  páginas deixariam de ser estáticas.
- `src/theme.tsx` tem `ThemeSwitcher` (o botão) e `ThemeSync` (reaplica o tema ao montar,
  necessário por causa do Strict Mode em desenvolvimento).
- O tema muda só a capa: azul-marinho com dourado no escuro, clara com azul-marinho no claro. O
  papel é igual nos dois. `apps/web-e2e/src/theme.spec.ts` confere as cores de fundo: se mudar
  `--color-surface` no `theme.css`, atualize `DARK` e `LIGHT` nele.
- Imagens de bandeiras no app levam `bg-white`.

## Registro de jogos (`src/games.ts`)

```ts
export const games: GameEntry[] = [
  {
    slug: 'bandeiras',
    title: 'Bandeiras do mundo',
    description:
      'Reconheça bandeiras, escreva nomes e ligue os pares. Escolha os tipos de pergunta e os continentes.',
    previewFlags: ['br', 'jp', 'ke', 'gb-sct'],
    configurable: true,
    showsDifficulty: true,
  },
  {
    slug: 'mapa',
    title: 'Países no mapa',
    description: 'Encontre cada país no mapa do mundo.',
    comingSoon: true,
  },
];
```

A página inicial lista `games` na ordem. `gameHref(game)` monta `/jogos/<slug>`,
que sempre começa a jogar, e `gameSettingsHref(game)` monta `/jogos/<slug>/configurar`. O
cartão só mostra a engrenagem, que leva à configuração, nos jogos com `configurable: true`.
Com `showsDifficulty: true`, o botão "Jogar" mostra, numa segunda linha menor, a dificuldade guardada do jogo de
bandeiras (`src/difficulty.tsx`). Ela só é conhecida no cliente: o HTML do servidor reserva a linha
vazia. Importe de `@countries/flag-quiz/difficulty`, e não de `@countries/flag-quiz`, que traria o
jogo e o catálogo para a página inicial.
Um jogo com `comingSoon: true` ainda não existe: o cartão fica inativo, com "Em breve" no lugar
dos botões, e não tem rota nem `previewFlags` (a ilustração é o `MapIcon`).
`getGame(slug)` fornece título e descrição aos metadados da rota. O cartão só mostra a descrição dos
jogos com `comingSoon`; nos outros, a ilustração ocupa esse espaço (`illustrationSize`, em `page.tsx`).

## Como adicionar um jogo

1. Crie a lib do jogo seguindo `libs/games/flag-quiz/AGENTS.md` (lógica pura +
   Client Component + testes + stories) e exporte o componente no `index.ts` dela.
2. Adicione a entrada em `games` (`src/games.ts`) com `slug`, `title`,
   `description` e 4 `previewFlags`. Se o jogo tiver tela de configuração, use também
   `configurable: true`. Se o jogo já estava anunciado, troque `comingSoon` por `previewFlags`.
3. Crie a rota `src/app/jogos/<slug>/page.tsx`:

   ```tsx
   import { getCountries } from '@countries/countries';
   import { MeuJogo } from '@countries/meu-jogo';
   import type { Metadata } from 'next';
   import { getGame } from '../../../games';

   const game = getGame('<slug>');
   export const metadata: Metadata = {
     title: game.title, // o layout acrescenta "— Devorador de países"
     description: game.description,
   };

   export default function Page() {
     return <MeuJogo catalog={getCountries()} exitHref="/" />;
   }
   ```

   Com `configurable: true`, crie também `src/app/jogos/<slug>/configurar/page.tsx`, com
   título próprio nos metadados.

4. Escreva os testes e2e em `apps/web-e2e/src/<slug>.spec.ts` (home → jogo → fim
   da rodada).
5. Verifique: `npx nx build web` e `npx nx e2e web-e2e`.

## Estilo

`src/app/global.css` importa as fontes, o Tailwind e os tokens de `libs/ui`, e declara
`@source '../../../../libs'`, para o Tailwind gerar as classes usadas nas libs.

As fontes são self-hosted: Fredoka (`@fontsource-variable/fredoka`), para os
textos, e Cousine 700 (`@fontsource/cousine`), só para a faixa de código. O Storybook importa
as mesmas em `libs/ui/.storybook/storybook.css`: ao trocar uma fonte, mude os dois arquivos.

## Comandos

```bash
npx nx dev web        # http://localhost:3000
npx nx build web
npx nx start web      # serve o build
npx nx lint web
npx nx e2e web-e2e    # Playwright (Chromium desktop + Pixel 7); sobe o dev server sozinho
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
