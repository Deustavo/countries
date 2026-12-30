# Tasks

Antes de começar: concluir `accept-english-names-and-attempts`, que mexe nos mesmos arquivos.

## 1. Lógica pura

- [x] 1.1 Trocar `'all'` por `'endless'` em `RoundSizeOption` e `ROUND_SIZE_OPTIONS`, com `effectiveRoundSize` devolvendo `Infinity` (decisões 1 e 6); testar em `config.spec.ts` e, em `config-storage.spec.ts`, a gravação e a leitura de "Infinita" e a conversão de `'all'` nas versões 1, 2 e 3 sem perder os outros campos; em `round.spec.ts`, trocar os casos de `'all'` por tamanhos numéricos, mantendo a checagem de respostas distintas e de bandeira excluída; verificar com `npx nx test flag-quiz`
- [x] 1.2 Criar `createEndlessBlock` em `round.ts` (decisão 2) e exportá-la; testar com várias sementes e centenas de perguntas: distância mínima com conjuntos de 4, 7 e 241, repetição antes de esgotar o conjunto, tipos equilibrados a cada pergunta, só países do conjunto e erro com conjunto menor que 4 ou sem tipos; verificar com `npx nx test flag-quiz`
- [x] 1.3 Acrescentar `more` a `continue` e a ação `finish` ao `roundReducer` (decisão 3); testar `finish` em `answering`, em `feedback`, com pares pela metade, sem respostas, em `loading` e em `finished`, a mesma bandeira errada duas vezes, e `continue` sem `more` igual a hoje; verificar com `npx nx test flag-quiz`

## 2. Telas

- [x] 2.1 Acrescentar `size="compact"` a `Button`, com teste e stories (normal e indisponível), e citá-lo em `libs/ui/AGENTS.md` se os tamanhos do botão estiverem descritos lá; verificar com `npx nx test ui`, `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 2.2 Mostrar "Infinita", no lugar de "Todas", e "Rodada infinita" em `FlagQuizSetup`; ajustar os testes que escolhem "Todas"; testar a escolha, o resumo e o bloqueio com 3 bandeiras, e criar a story; verificar com `npx nx test flag-quiz`
- [x] 2.3 Ligar a rodada infinita em `FlagQuizGame`: primeiro bloco no `deal`, `advance` nos dois `continue`, placar, "Encerrar" e `CodeStrip` sem total (decisões 3 e 4); testar passar do tamanho do conjunto, "1 acerto", "Encerrar" indisponível no início, com feedback e no meio da pergunta, foco no título do resultado, "Jogar novamente" zerando o placar e a ausência de "Encerrar" numa rodada de 10; verificar com `npx nx test flag-quiz`
- [x] 2.4 Criar as stories da rodada infinita (pergunta, feedback e resultado) e a do placar com 3 dígitos em 320 px; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 2.5 Atualizar `libs/games/flag-quiz/AGENTS.md`: tamanhos, sorteio em blocos, `finish`, cabeçalho e comportamentos garantidos; verificar que os nomes citados existem no código

## 3. Testes e2e

- [x] 3.1 Trocar `'all'` por `'endless'` em `game-config.ts` e, nos testes que usavam "Todas" (`flag-quiz-setup.spec.ts`, `question-types.spec.ts` e `flag-quiz.spec.ts`), usar um tamanho numérico ou a rodada infinita encerrada no fim, sem perder nenhuma checagem; verificar com `npx nx e2e web-e2e`
- [x] 3.2 Testar no navegador: escolher "Infinita" e jogar além de um conjunto de 4 bandeiras, encerrar e conferir o total, a escolha lembrada ao recarregar, uma configuração guardada com "Todas" abrindo em "Infinita" e "Jogar" na página inicial começando direto; verificar com `npx nx e2e web-e2e`
- [x] 3.3 Testar só com o teclado: responder, continuar e chegar a "Encerrar" com Tab; verificar com `npx nx e2e web-e2e`
- [x] 3.4 Estender à rodada infinita os testes de estabilidade ao responder, de opções visíveis com o feedback em 320 × 568 e de largura em 320 px, e confirmar que a configuração cabe em 1000 × 1000 sem rolar; verificar com `npx nx e2e web-e2e`

## 4. Verificação final

- [x] 4.1 Jogar uma rodada infinita no navegador com os quatro tipos, em celular e computador e nos dois temas; verificar cada cenário das specs e corrigir o que falhar
- [x] 4.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate add-endless-round --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `add-endless-round` (skill `openspec-archive-change`) depois da revisão do usuário.
