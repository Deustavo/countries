# Tasks

## 1. Monorepo e ferramentas

- [x] 1.1 Criar workspace Nx com npm workspaces na raiz (`nx.json`, `package.json`, `tsconfig.base.json`) e verificar que `npx nx report` executa sem erro
- [x] 1.2 Configurar ESLint (flat config) com `@nx/enforce-module-boundaries` e as tags `type:app|feature|ui|data`, Prettier e `.editorconfig`; verificar com `npx nx run-many -t lint` passando
- [x] 1.3 Gerar `apps/web` (Next.js, App Router, TypeScript, Tailwind v4, `lang="pt-BR"`) e verificar que `npx nx dev web` serve uma página em `localhost:3000`
- [x] 1.4 Gerar `libs/ui`, `libs/countries` e `libs/games/flag-quiz` com Vitest e tags corretas; verificar que `npx nx run-many -t test` roda (mesmo vazio) e que importar `@countries/ui` no app compila
- [x] 1.5 Configurar Storybook em `libs/ui` (React + Vite, addons essentials e a11y) carregando stories de `libs/ui` e `libs/games/*`, com os tokens/Tailwind compartilhados; verificar que `npx nx storybook ui` abre e `npx nx build-storybook ui` conclui
- [x] 1.6 Gerar `apps/web-e2e` com Playwright e verificar que `npx nx e2e web-e2e` roda um teste de fumaça na página inicial

## 2. Catálogo de bandeiras (`flag-catalog`)

- [x] 2.1 Escrever `tools/scripts/generate-countries.ts` (world-countries + Intl pt-BR + overrides + flag-icons), gerar `libs/countries/src/data/countries.json` e copiar SVGs para `apps/web/public/flags/`; verificar executando `npx nx run countries:generate` duas vezes sem diff no git
- [x] 2.2 Adicionar as entradas extras das nações do Reino Unido (`GB-ENG`, `GB-SCT`, `GB-WLS`, `GB-NIR`) com nomes pt-BR; verificar que aparecem no JSON e que os SVGs existem em `apps/web/public/flags/`
- [x] 2.3 Implementar remoção de bandeiras duplicadas por hash de SVG e o mapa `name-overrides.ts`; verificar que `BV`, `SJ`, `HM`, `UM` não estão no JSON e que nomes como "Tchéquia" e "Ilhas Malvinas" estão corretos
- [x] 2.4 Expor tipos e helpers (`Country`, `getCountries()`, `getCountry(code)`, `flagUrl(code)`) e escrever testes: 193 membros da ONU presentes, territórios `AW/GL/FK/PR/FO` e nações `GB-ENG/GB-SCT/GB-WLS/GB-NIR` presentes, códigos e nomes únicos, todo SVG referenciado existe; verificar com `npx nx test countries`
- [x] 2.5 Escrever `libs/countries/AGENTS.md` (como regenerar, como corrigir um nome, como adicionar entradas extras sem código ISO, licenças das fontes, ressalva sobre a bandeira da Irlanda do Norte) e verificar que o comando documentado funciona como escrito

## 3. Componentes de UI (`libs/ui`)

- [x] 3.1 Definir tokens de design (cores de sucesso/erro/neutro, raio, sombra "3D" dos botões estilo Duolingo, tipografia) e keyframes `bounce-reveal` e `shake` com variantes `motion-reduce`; verificar visualmente numa story "Tokens"
- [x] 3.2 Implementar `Button` e `OptionButton` (estados `idle`, `selected-correct`, `selected-wrong`, `reveal-correct`, `disabled`, com número do atalho) com stories por estado e testes de acessibilidade (role, `aria-disabled`); verificar com `npx nx test ui` e addon a11y sem violações
- [x] 3.3 Implementar `ProgressBar` (`value`/`max`, `role="progressbar"`) e `FlagImage` (alt genérico obrigatório, proporção 4:3) com stories e testes; verificar com `npx nx test ui`
- [x] 3.4 Implementar `FeedbackPanel` (variantes sucesso/erro, mensagem, botão "Continuar", animação de entrada por baixo) com stories e testes; verificar com `npx nx test ui`
- [x] 3.5 Implementar `GameCard` e `ResultSummary` com stories e testes; verificar com `npx nx test ui`
- [x] 3.6 Escrever `libs/ui/AGENTS.md` (componentes sem lógica de domínio, toda variação com story, nomenclatura, a11y) e verificar que todas as stories existentes seguem a regra

## 4. Lógica e tela do jogo (`flag-quiz`)

- [x] 4.1 Implementar `createRound(catalog, rng, size)` com distratores da mesma região e embaralhamento; testes com rng com seed: 10 respostas distintas, 4 opções distintas, exatamente uma correta, posição da correta varia; verificar com `npx nx test flag-quiz`
- [x] 4.2 Implementar o reducer da rodada (`answering` → `feedback` → `finished`, ações `select`/`continue`/`restart`, ignorar `select` fora de `answering`) com testes de cada transição e da contagem de acertos/erros; verificar com `npx nx test flag-quiz`
- [x] 4.3 Implementar `FlagQuizGame` (Client Component) compondo os componentes de UI: barra de progresso, bandeira, opções, painel de feedback, animação da opção correta no erro, atalhos 1–4 e Enter, botão sair; sorteio só após montar; testes com Testing Library para acerto, erro e teclado; verificar com `npx nx test flag-quiz`
- [x] 4.4 Implementar a tela de resultado (N de 10, lista de erros com bandeira e nome, "Jogar novamente") e stories de `FlagQuizGame` com rng fixo; verificar com `npx nx test flag-quiz` e no Storybook
- [x] 4.5 Escrever `libs/games/flag-quiz/AGENTS.md` (lógica pura separada da UI, rng injetável, como criar um novo jogo seguindo este modelo) e verificar que o exemplo descrito corresponde ao código

## 5. Aplicação web (`games-hub`)

- [x] 5.1 Criar página inicial `/` com cabeçalho do site e `GameCard` "Bandeiras" a partir de um registro de jogos (`apps/web/src/games.ts`); verificar no navegador e com teste e2e
- [x] 5.2 Criar rota `/jogos/bandeiras` renderizando `FlagQuizGame` com o catálogo e metadados (título/descrição da página); verificar que `npx nx build web` conclui sem erros
- [x] 5.3 Escrever testes e2e: abrir home → jogar → responder 10 perguntas (acertando e errando) → ver resultado → jogar novamente; e checar que o erro mostra a resposta correta; verificar com `npx nx e2e web-e2e`
- [x] 5.4 Escrever `apps/web/AGENTS.md` (rotas, registro de jogos, o que fica no app vs. nas libs) e verificar que os passos para adicionar um jogo estão completos

## 6. Documentação raiz e integração

- [x] 6.1 Escrever `AGENTS.md` raiz (visão geral, mapa de projetos, regras de dependência, comandos, fluxo OpenSpec propose → apply → archive, definição de pronto) e `CLAUDE.md` importando `@AGENTS.md`; verificar que cada comando citado executa
- [x] 6.2 Escrever `README.md` (como rodar, scripts, atribuição de `flag-icons` e `world-countries`)
- [x] 6.3 Verificação final: `npx nx run-many -t lint test build` e `npx nx e2e web-e2e` passando, e `openspec validate add-flag-quiz-game --strict` sem erros

## Workflow follow-up

- Revisar o plano com o usuário antes de iniciar a implementação (`/openspec-apply-change`).
- Após implementação e revisão, arquivar a mudança com `openspec archive add-flag-quiz-game` para mover as specs para `openspec/specs/`.
