# Tasks

## 1. Tela

- [x] 1.1 Separar básicas e avançadas no `RoundSetup`, com a seção aberta só quando faltam bandeiras ou países; verificar com `npx nx test game-kit`
- [x] 1.2 Ajustar os testes e as stories dos dois jogos, com uma story das avançadas abertas; verificar com `npx nx run-many -t test`
- [x] 1.3 Conferir a seção aberta em 320 px e no desktop, com capturas

## 2. Fluxo completo e documentação

- [x] 2.1 Atualizar os testes e2e que usam opções avançadas e cobrir abrir, fechar e abrir já expandida; verificar com `npx nx e2e web-e2e`
- [x] 2.2 Atualizar `libs/games/game-kit/AGENTS.md` e `libs/games/flag-quiz/AGENTS.md`

## 3. Verificação final

- [x] 3.1 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate split-advanced-settings --strict`; verificar que tudo passa
