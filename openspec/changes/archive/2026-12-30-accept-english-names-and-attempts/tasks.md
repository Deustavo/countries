# Tasks

## 1. Nomes em inglês no catálogo

- [x] 1.1 Criar `tools/scripts/english-names.ts` com a tabela da decisão 2 e fazer o gerador juntar os nomes em `aliases`, com as regras de repetição da decisão 3; verificar que a geração falha com "Irlanda" em `GB-NIR`, com um nome automático que pertence a outra entrada e sem o nome de `GB-ENG` (desfazendo cada teste)
- [x] 1.2 Regenerar com `npx nx run countries:generate`; verificar que rodar de novo não produz diff e que nenhum SVG mudou
- [x] 1.3 Em `countries.spec.ts`, testar "Germany", "Brazil", "Scotland", "USA", "Czech Republic" e a Argentina sem `aliases`, no lugar do Brasil, que passa a ter "Brazil"; verificar com `npx nx test countries`
- [x] 1.4 Atualizar o comentário de `aliases` em `countries.ts`, o cabeçalho do gerador e `libs/countries/AGENTS.md` (de onde vêm os nomes em inglês e como acrescentar um); verificar que os arquivos citados existem e que `npx nx lint countries` passa
- [x] 1.5 Testar em `answer-text.spec.ts` e `feedback-message.spec.ts` o acerto com "germany" e a mensagem "No jogo: Alemanha", e o acerto com "Argentina" sem mensagem; verificar com `npx nx test flag-quiz`

## 2. Lógica das tentativas

- [x] 2.1 Acrescentar `maxAttempts` a `QuizConfig` e `DEFAULT_CONFIG`, com `MAX_ATTEMPTS_OPTIONS`; gravar na versão 3 e ler as versões 1 e 2 (decisões 6 e 7); testar campo ausente, 0, 6, 2.5 e "3" em texto virando 3 sem perder os outros campos; verificar com `npx nx test flag-quiz`
- [x] 2.2 Acrescentar `maxAttempts` e `misses` ao estado da rodada, a nova regra de `submit-text` e `attemptsLeft` (decisão 4), e passar `maxAttempts` no `restart` de `FlagQuizGame`; testar erro com tentativas restantes, acerto na 2ª, esgotamento, limite 1, texto vazio, repetido com outra grafia, "Não sei" depois de errar e contagem zerada na pergunta seguinte; verificar com `npx nx test flag-quiz`
- [x] 2.3 Criar a função pura `attemptsHint` com os textos da decisão 5; testar singular, plural e cada situação da tabela; verificar com `npx nx test flag-quiz`

## 3. Telas

- [x] 3.1 Acrescentar `hint` a `TextField` (decisão 5), com testes de `aria-describedby`, de `role="status"` e do campo sem `hint` igual a hoje, e stories com texto de apoio nos estados `idle` e `error`; verificar com `npx nx test ui`, `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 3.2 Ligar as tentativas em `TypeNameQuestion`: aviso, erro até o texto mudar, texto mantido e foco de volta ao campo; testar cada cenário de "Aviso de tentativa errada", inclusive o nome do país ausente da tela, e criar a story "depois de errar"; verificar com `npx nx test flag-quiz`
- [x] 3.3 Acrescentar "Tentativas para escrever o nome" a `FlagQuizSetup`, ao lado de "Tamanho da rodada" a partir de `sm`; testar padrão, mudança e rótulo do grupo; verificar com `npx nx test flag-quiz`
- [x] 3.4 Atualizar `libs/games/flag-quiz/AGENTS.md`: estado, regra das tentativas, nomes em inglês, `QuizConfig` e gravação na versão 3; verificar que os nomes citados existem no código

## 4. Testes e2e

- [x] 4.1 Acrescentar `maxAttempts` a `game-config.ts` e gravar na versão 3, ajustando os testes de `question-types.spec.ts` que esperam erro na primeira resposta escrita; verificar que eles passam sem perder nenhuma checagem
- [x] 4.2 Testar no navegador: acerto com nome em inglês, acerto na 2ª tentativa, esgotar as 3, Enter mantido pressionado gastando só uma, e a escolha de 2 tentativas lembrada ao recarregar e na rodada direta; verificar com `npx nx e2e web-e2e`
- [x] 4.3 Testar a leitura de uma configuração da versão 2 e incluir o controle novo no percurso por teclado de `flag-quiz-setup.spec.ts`; verificar com `npx nx e2e web-e2e`
- [x] 4.4 Estender os testes de estabilidade à tentativa errada em 320 × 568, 412 × 839 e 1280 × 800, com "Continuar" visível no fim; confirmar que a configuração cabe em 1000 × 1000 sem rolar; verificar com `npx nx e2e web-e2e`

## 5. Verificação final

- [x] 5.1 Jogar uma rodada de "Escrever o nome" no navegador, em celular e computador, nos dois temas e só com o teclado; verificar cada cenário das specs e corrigir o que falhar
- [x] 5.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate accept-english-names-and-attempts --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `accept-english-names-and-attempts` (skill `openspec-archive-change`) depois da revisão do usuário.

## 6. Opções de tentativas

- [x] 6.1 Trocar as opções de 1 a 5 por 1, 2, 3 ou infinitas, com aviso próprio sem limite; testar configuração, gravação, aviso e rodada, e criar a story; verificar com `npx nx run-many -t lint test build`, `npx nx e2e web-e2e` e as stories nos dois temas

## 7. Tremor no erro

- [x] 7.1 Fazer o `TextField` tremer ao entrar em erro, menos com "Não sei" ou movimento reduzido; testar o componente e a pergunta, e criar a story; verificar com `npx nx run-many -t lint test build`, `npx nx e2e web-e2e` e as stories nos dois temas
