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

| Rota                          | Arquivo                                       | O que faz                                                                                             |
| ----------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/`                           | `src/app/page.tsx`                            | Cabeçalho do site e um `GameCard` por item de `games`, com "Jogar" e, se `configurable`, a engrenagem |
| `/jogos/bandeiras`            | `src/app/jogos/bandeiras/page.tsx`            | `FlagQuizGame` com `startAt="round"`: começa direto uma rodada com a última configuração guardada     |
| `/jogos/bandeiras/configurar` | `src/app/jogos/bandeiras/configurar/page.tsx` | `FlagQuizGame` com `startAt="setup"`: abre na configuração da rodada                                  |

- As duas rotas do jogo são estáticas e usam o mesmo catálogo reduzido (`code`, `name`,
  `region`, `sovereign`), montado em `src/app/jogos/bandeiras/catalog.ts`.
- Páginas são Server Components; a tela do jogo é um Client Component que vem da lib.
- Server Component → Client Component: só props serializáveis (dados, strings).
  Por isso o jogo recebe `catalog` e `exitHref`, e não funções ou `<Link>`.
- `layout.tsx` declara `lang="pt-BR"`. Todos os textos visíveis ficam em pt-BR.
- `public/flags/*.svg` é gerado por `npx nx run countries:generate`: não edite à mão.

## Tema

O site inicia no **escuro**; o usuário troca pelo botão "Tema escuro" da página inicial, e a
escolha fica no `localStorage`, na chave `countries:theme`. A lógica está em `@countries/ui`.

- `src/app/layout.tsx` envia `data-theme="dark"` e um script inline no `<head>`, que aplica o
  tema guardado antes da primeira pintura. Não leia o tema no servidor (cookies): as
  páginas deixariam de ser estáticas.
- `src/theme.tsx` tem `ThemeSwitcher` (o botão) e `ThemeSync` (reaplica o tema ao montar,
  necessário por causa do Strict Mode em desenvolvimento).
- Imagens de bandeiras no app levam `bg-white`.

## Registro de jogos (`src/games.ts`)

```ts
export const games: GameEntry[] = [
  {
    slug: 'bandeiras',
    title: 'Bandeiras',
    description:
      'Veja a bandeira e escolha o país certo. Escolha os continentes e o tamanho da rodada.',
    previewFlags: ['br', 'jp', 'ke', 'gb-sct'],
    configurable: true,
  },
];
```

A página inicial lista `games` na ordem. `gameHref(game)` monta `/jogos/<slug>`,
que sempre começa a jogar, e `gameSettingsHref(game)` monta `/jogos/<slug>/configurar`. O
cartão só mostra a engrenagem, que leva à configuração, nos jogos com `configurable: true`.
`getGame(slug)` fornece título e descrição aos metadados da rota.

## Como adicionar um jogo

1. Crie a lib do jogo seguindo `libs/games/flag-quiz/AGENTS.md` (lógica pura +
   Client Component + testes + stories) e exporte o componente no `index.ts` dela.
2. Adicione a entrada em `games` (`src/games.ts`) com `slug`, `title`,
   `description` e `previewFlags`. Se o jogo tiver tela de configuração, use também
   `configurable: true`.
3. Crie a rota `src/app/jogos/<slug>/page.tsx`:

   ```tsx
   import { getCountries } from '@countries/countries';
   import { MeuJogo } from '@countries/meu-jogo';
   import type { Metadata } from 'next';
   import { getGame } from '../../../games';

   const game = getGame('<slug>');
   export const metadata: Metadata = {
     title: `${game.title} — Países`,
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

`src/app/global.css` importa a fonte Nunito (self-hosted via
`@fontsource-variable/nunito`), o Tailwind, os tokens de `libs/ui` e declara
`@source '../../../../libs'`, para o Tailwind gerar as classes usadas nas libs.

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
