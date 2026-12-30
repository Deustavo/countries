# Tasks

## 1. Regras do jogo

- [x] 1.1 Criar `lookalikes.ts` com os grupos do design e a função que diz se dois países são parecidos, por grau; verificar em `lookalikes.spec.ts`, que também confere os códigos com o catálogo
- [x] 1.2 Separar as parecidas em `withDistractors`, com a opção `separate` em `createRound` e `createEndlessBlock`; verificar em `round.spec.ts` os níveis, as incorretas entre si e o conjunto de 4 com Romênia e Chade
- [x] 1.3 Passar `separate` conforme a dificuldade em `FlagQuizGame`, na rodada definida e na infinita; verificar em `FlagQuizGame.spec.tsx`
- [x] 1.4 Criar `continentHint` e as siglas dos 6 continentes; verificar com um teste para cada cenário de "Sigla do continente"
- [x] 1.5 Documentar os grupos, a separação e como acrescentar um grupo em `libs/games/flag-quiz/AGENTS.md`; verificar que os nomes citados existem no código

## 2. Sigla na bandeira

- [x] 2.1 Criar `ImageTag` e a prop `imageTag` em `FlagImage`, `ImageOptionButton` e `MatchTile`, com testes, stories e `libs/ui/AGENTS.md`; verificar com `npx nx test ui`, `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 2.2 Mostrar a sigla nos quatro tipos de pergunta, com o continente no nome acessível, e fazer uma story com Romênia e Chade; verificar em `questions.spec.tsx`
- [x] 2.3 Explicar a sigla na etapa "Escrever o nome" da ajuda; verificar em `QuestionTypesHelp.spec.tsx` e, no e2e da ajuda, que a janela não muda de tamanho
- [x] 2.4 Conferir as bandeiras dos grupos com sigla em 320, 768 e 1024 px, nos dois temas; verificar por capturas de tela que ela é legível e não cobre o que diferencia a bandeira
- [x] 2.5 Mostrar a dica "Continente: …" ao passar o mouse, tocar ou focar a sigla, sem responder à pergunta; verificar em `ImageTag.spec.tsx`, nas stories e no e2e, com mouse, toque e teclado

## 3. Integração

- [x] 3.1 Cobrir em `apps/web-e2e` uma rodada com o conjunto Romênia, Chade, Brasil e Japão: siglas "EU" e "AF" só nas duas primeiras; verificar com `npx nx e2e web-e2e`
- [x] 3.2 Verificar `npx nx run-many -t lint test build` e `openspec validate add-lookalike-flags --strict`
