# apps/web — site (Next.js, App Router)

Tag Nx: `type:app`. Pode importar `type:feature` (jogos), `type:game-kit`, `type:ui` e `type:data`.

O app só **compõe**: rotas, metadados, layout e o registro de jogos. Regra de jogo,
componentes visuais e dados ficam nas libs.

| Fica no app                                                        | Fica nas libs                                     |
| ------------------------------------------------------------------ | ------------------------------------------------- |
| Rotas (`src/app/**/page.tsx`), `layout.tsx`, metadados             | Lógica e tela de cada jogo (`libs/games/<nome>`)  |
| Registro de jogos (`src/games.ts`)                                 | Componentes visuais (`libs/ui`)                   |
| CSS de entrada (`src/app/global.css`)                              | Tokens de design (`libs/ui/src/styles/theme.css`) |
| Arquivos estáticos (`public/`) — bandeiras e mapas são **gerados** | Catálogo de países (`libs/countries`)             |

## Rotas

| Rota                          | Arquivo                                       | O que faz                                                                                                |
| ----------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `/`                           | `src/app/page.tsx`                            | Capa do site: título e um `GameCard` por item de `games`, com "Jogar" e, se `configurable`, a engrenagem |
| `/jogos/bandeiras`            | `src/app/jogos/bandeiras/page.tsx`            | `FlagQuizScreen` com `startAt="round"`: começa direto uma rodada com a última configuração guardada      |
| `/jogos/bandeiras/configurar` | `src/app/jogos/bandeiras/configurar/page.tsx` | `FlagQuizScreen` com `startAt="setup"`: abre na configuração da rodada                                   |
| `/jogos/mapa`                 | `src/app/jogos/mapa/page.tsx`                 | `MapGlobeScreen` com `startAt="round"`                                                                   |
| `/jogos/mapa/configurar`      | `src/app/jogos/mapa/configurar/page.tsx`      | `MapGlobeScreen` com `startAt="setup"`                                                                   |
| `/jogos/bandeiras/online`     | `src/app/jogos/bandeiras/online/page.tsx`     | `OnlineMatch`, de `@countries/flag-quiz/online`, já procurando adversário                                |
| `/jogos/mapa/online`          | `src/app/jogos/mapa/online/page.tsx`          | `MapOnlineMatch`, de `@countries/map-globe/online`, já procurando adversário                             |

- As páginas online passam `apiUrl` e `soloHref` (`gameHref(game)`, para "Jogar sozinho" na espera); a das
  bandeiras passa também o catálogo (`getFlagQuizCatalog()`). As perguntas vêm da API.
- **API de partidas:** o endereço vem de `NEXT_PUBLIC_MATCH_API_URL`, lido no build. Em desenvolvimento, é o de
  `.env.development` (`http://localhost:8787`); em produção, o da Vercel. Sem ele, ou com a API fora
  do ar, "Jogar online" fica desabilitado, com "Servidor offline", a página online diz que o modo está
  indisponível, e o resto do site funciona.
- As duas rotas de cada jogo usam o mesmo Client Component (`src/flag-quiz-screen.tsx` e
  `src/map-globe-screen.tsx`). "Começar" e "Mudar configuração" trocam de tela sem carregar outra
  página, e `showGameRoute` (`src/game-routes.ts`) põe no navegador o endereço e o título da rota da
  tela aberta (`history.replaceState`).
- As rotas são estáticas, e cada jogo recebe só os campos do catálogo que usa, montados no
  `catalog.ts` da pasta dele. O do mapa não tem `aliases` nem as nações do Reino Unido.
- Páginas são Server Components; a tela do jogo é um Client Component que vem da lib.
- Server Component → Client Component: só props serializáveis (dados, strings).
  Por isso o jogo recebe `catalog` e `exitHref`, e não funções ou `<Link>`.
- `layout.tsx` declara `lang="pt-BR"`. Todos os textos visíveis ficam em pt-BR.
- O nome do site, "Devorador de países", fica em `siteName` (`src/site.ts`); o `layout.tsx` o acrescenta ao
  título de cada página (`title.template`). As páginas declaram só o próprio título. O `<h1>` da
  página inicial repete o nome.
- O ícone do site é `src/app/icon.svg`. `favicon.ico` (16, 32 e 48 px) e `apple-icon.png` (180 px,
  sem cantos arredondados), na mesma pasta, são cópias dele: mudou o SVG, gere os dois de novo.
- `public/flags/*.svg` é gerado por `npx nx run countries:generate`, e `public/globe/*`, por
  `npx nx run map-globe:generate`: não edite à mão.
- A página inicial não baixa o three.js, o mapa do globo nem o catálogo, nem ao adiantar as páginas
  dos jogos. `apps/web-e2e/src/map-globe-setup.spec.ts` confere; no build, é onde isso importa.
- Ela também não baixa o modo online: o link "Jogar online" tem `prefetch={false}`, e a contagem de
  jogadores vem da entrada leve `@countries/game-kit/online/players` (`home.spec.ts` confere).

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
- A ilustração do cartão é montada em `page.tsx`, conforme o `preview` do jogo: 4 bandeiras em grade
  2×2 ou uma imagem, sobre o brasão (`Guilloche` com `variant="crest"`). O `GameCard` já a esconde de leitores de tela.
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
    preview: { flags: ['br', 'jp', 'ke', 'gb-sct'] },
    online: 'flags',
    configurable: true,
    showsDifficulty: true,
  },
  {
    slug: 'mapa',
    title: 'Países no mapa',
    description: 'Gire o globo e encontre cada país pela bandeira e pelo nome.',
    preview: { image: '/globe/world-map.svg' },
    online: 'map',
    configurable: true,
    showsDifficulty: true,
  },
];
```

A página inicial lista `games` na ordem. `gameHref(game)` monta `/jogos/<slug>`,
que sempre começa a jogar, e `gameSettingsHref(game)` monta `/jogos/<slug>/configurar`. O
cartão só mostra a engrenagem, que leva à configuração, nos jogos com `configurable: true`.
Com `showsDifficulty: true`, o botão "Jogar" mostra, numa segunda linha menor, a dificuldade guardada
daquele jogo, lida pela função do `slug` em `loaders` (`src/difficulty.tsx`). Ela só é conhecida no
cliente: o HTML do servidor reserva a linha vazia. Importe da entrada `/difficulty` do jogo (ex.:
`@countries/flag-quiz/difficulty`), e não da principal, que traria o jogo para a página inicial.
Com `online`, o cartão troca "Jogar" por "Jogar sozinho" e ganha, embaixo, "Jogar online", que leva a
`gameOnlineHref(game)` (`/jogos/<slug>/online`). O valor é o nome do jogo na API (`'flags'` ou `'map'`, tipo
`OnlineGame`), a chave dele na resposta de `/players`. Hoje os dois jogos têm.
O botão (`OnlineButton`, em `src/online-button.tsx`) tem duas linhas, e a segunda segue o estado da consulta,
uma só para todos os cartões:

| Estado     | Segunda linha                               | Elemento                        |
| ---------- | ------------------------------------------- | ------------------------------- |
| `checking` | Vazia (HTML do servidor, antes da resposta) | `LeaveLink`                     |
| `online`   | "X jogadores online", os daquele jogo       | `LeaveLink`                     |
| `offline`  | "Servidor offline"                          | `<button aria-disabled="true">` |

O botão desabilitado continua alcançável pelo teclado, e o foco se mantém quando o link vira botão ou volta.
Os e2e comuns rodam sem a API: se o teste aciona ou mede "Jogar online", chame `mockPlayers(page)`
(`apps/web-e2e/src/match-api.ts`) antes de abrir a página inicial.
Um jogo com `comingSoon: true` ainda não existe: o cartão fica inativo, com "Em breve" no lugar
dos botões, e não tem rota nem `preview` (a ilustração é o `MapIcon`). Hoje nenhum jogo está assim.
`getGame(slug)` fornece título e descrição aos metadados da rota. O cartão só mostra a descrição dos
jogos com `comingSoon`; nos outros, a ilustração ocupa esse espaço (`illustrationSize`, em `page.tsx`).

## Como adicionar um jogo

1. Crie a lib do jogo seguindo `libs/games/flag-quiz/AGENTS.md` (lógica pura +
   Client Component + testes + stories) e exporte o componente no `index.ts` dela.
2. Adicione a entrada em `games` (`src/games.ts`) com `slug`, `title`,
   `description` e `preview` (4 bandeiras ou uma imagem). Se o jogo tiver tela de configuração, use
   também `configurable: true`. Se tiver dificuldade guardada, use `showsDifficulty: true` e
   acrescente a leitura dela a `loaders`, em `src/difficulty.tsx`. Se tiver partidas online, use
   `online: '<nome na API>'`, com o nome em `OnlineGame`. Se o jogo já estava anunciado,
   troque `comingSoon` por `preview`.
3. Crie a rota `src/app/jogos/<slug>/page.tsx`:

   ```tsx
   import { getCountries } from '@countries/countries';
   import { MeuJogo } from '@countries/meu-jogo';
   import type { Metadata } from 'next';
   import { getPlayableGame } from '../../../games';

   const game = getPlayableGame('<slug>');
   export const metadata: Metadata = {
     title: game.title, // o layout acrescenta "— Devorador de países"
     description: game.description,
   };

   export default function Page() {
     return <MeuJogo catalog={getCountries()} exitHref="/" />;
   }
   ```

   Com `configurable: true`, crie também `src/app/jogos/<slug>/configurar/page.tsx`, com
   título próprio nos metadados (`settingsTitle`), e um Client Component que chame
   `showGameRoute` ao trocar de tela, como `src/map-globe-screen.tsx`.

   Com `online`, crie também `src/app/jogos/<slug>/online/page.tsx`. A API precisa aceitar o jogo e
   contá-lo em `/players` ("Acrescentar um jogo", no `AGENTS.md` do `countries-api`): publique-a antes.

4. Escreva os testes e2e em `apps/web-e2e/src/<slug>.spec.ts` (home → jogo → fim
   da rodada). Com `online`, acrescente o jogo ao `mockPlayers`.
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
