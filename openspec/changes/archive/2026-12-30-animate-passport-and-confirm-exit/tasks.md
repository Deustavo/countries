# Tasks

## 1. Design system

- [x] 1.1 Criar e exportar `ConfirmDialog`, com testes e stories; verificar com `npx nx test ui` e `npx nx test-storybook ui`

## 2. Jogo

- [x] 2.1 Fazer `GameSheet` subir ao montar e descer com `closing`, sem animação com movimento reduzido
- [x] 2.2 Montar uma folha só em `FlagQuizGame` e esperar a descida ao trocar de tela e ao sair; verificar com `npx nx test flag-quiz`
- [x] 2.3 Pedir confirmação ao sair da rodada, com os atalhos desligados enquanto a janela está aberta; testes e story

## 3. Verificação

- [x] 3.1 Escrever `sheet-transition.spec.ts` e fazer os testes que medem posições esperarem a folha
- [x] 3.2 Atualizar os `AGENTS.md` de `libs/ui` e `libs/games/flag-quiz`
- [x] 3.3 Rodar `lint`, `test`, `build`, `e2e`, as stories nos dois temas e `openspec validate --strict`
