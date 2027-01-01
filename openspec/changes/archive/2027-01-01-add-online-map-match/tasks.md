# Tasks

As tarefas da API estão em `countries-api/openspec/changes/add-map-match/tasks.md`; aqui elas aparecem com o prefixo `API` (por exemplo, `API 3.1`). Esta seção "Execução" vale para as duas mudanças.

## Execução

Quem aplica é o **tech lead**: em cada onda, dispara numa mesma mensagem um subagente `openspec-worker` por frente, com as tarefas, os arquivos da frente, o que as outras fazem e como verificar. Ao fim da onda, revisa, confere que cada frente ficou nos seus arquivos, roda as verificações da onda, integra e só então marca as tarefas (nos dois `tasks.md`). Caminhos do site são relativos a `countries-front/`; os da API, a `countries-api/`.

| Onda | Frente | Tarefas | Só esta frente muda | Depende de |
| --- | --- | --- | --- | --- |
| 0 | Tech lead | 0.1 | `openspec/` | tarefa 8.4 de `add-online-flag-match`, com o usuário |
| 1 | A · contrato comum | 1.1 | `libs/games/game-kit/src/lib/online/protocol.ts`, `libs/games/flag-quiz/src/lib/online/protocol.ts` | onda 0 |
| 1 | B · conjunto do mapa | 3.2 | `libs/games/map-globe/src/lib/config.ts`, `config.spec.ts` | onda 0 |
| 1 | C · regras genéricas na API | API 2.1, API 3.1 | API `src/match/`, `test/match.spec.ts`, `test/fixtures.ts` | — |
| 1 | D · filas por jogo | API 3.2, API 3.3 | API `src/http/`, `src/objects/`, `test/api.spec.ts`, `test/client.ts`, `wrangler.jsonc` | — |
| 2 | E · online comum no `game-kit` | 1.2, 1.3, 1.4, 1.5, 2.1 (texto da espera) | `libs/games/game-kit/src/lib/online/` (menos `protocol.ts`), `libs/games/game-kit/src/online.ts`, `libs/games/flag-quiz/src/lib/online/` (menos `protocol.ts`), `libs/games/flag-quiz/src/online.ts`, `tsconfig.base.json`, `AGENTS.md` do `game-kit` e do `flag-quiz` | A |
| 2 | F · contrato e reducer online do mapa | 3.1, 3.3 | `libs/games/map-globe/src/lib/online/protocol.ts`, `optimistic.ts`, `optimistic.spec.ts` | A, B |
| 3 | Tech lead | API 1.1, 3.4, API 4.1 | API `tools/sync-game.mjs`, `vendor/` | E, F |
| 3 | G · telas online do mapa | 4.1, 4.2, 4.3, 4.4 | `libs/games/map-globe/src/lib/online/` (menos o da frente F), `libs/games/map-globe/src/online.ts`, `GlobeRound.tsx`, `GlobeScreen.tsx`, as stories e specs deles e o alias `@countries/map-globe/online` em `tsconfig.base.json` | E, F |
| 3 | H · partida do mapa na API | API 4.2, API 4.3, API 4.5 (parte de `match.spec.ts`) | API `src/match/`, `test/match.spec.ts` | C, sincronização da onda 3 |
| 3 | I · validação do mapa na API | API 4.4, API 4.5 (parte de `api.spec.ts`) | API `src/protocol/`, `src/objects/match-object.ts`, `test/messages.spec.ts`, `test/api.spec.ts` | D, sincronização da onda 3 |
| 4 | J · app e página inicial | 2.2, 5.1, 5.2 | `apps/web/`, `apps/web-e2e/src/` (menos os arquivos da frente K), caminho da fila nas bandeiras (`libs/games/flag-quiz/src/lib/online/`) | G, D |
| 4 | K · e2e do mapa online | 5.3, 5.4 | `apps/web-e2e/src/online-map-match.spec.ts`, `apps/web-e2e/online/map-match.spec.ts` | G, H, I |
| 4 | L · documentação | 4.5, 5.5, API 4.6 | `libs/games/map-globe/AGENTS.md`, `AGENTS.md` da raiz, `apps/web/AGENTS.md`, `README.md`, API `AGENTS.md` e `docs/operacao.md` | G, H, I |
| 5 | Tech lead | 6.1, 6.2, API 3.4, API 4.7, 6.3, 6.4 | — | ondas 1 a 4 |

Combinados entre frentes paralelas, para não precisarem esperar umas pelas outras:

- **C e D (onda 1):** `createMatch(game, questions, credentials, now)` e `drawQuestions(game, rng)`, com `game: 'flags' | 'map'`. C as implementa em `src/match/`; D as chama de `src/objects/`. Até a onda 3, `drawQuestions('map', …)` pode lançar "ainda não implementado".
- **E e F (onda 2):** F usa só o contrato comum que A publicou; não importa nada de `MatchClient` nem de `OnlineMatch`.
- **G (onda 3):** usa o `OnlineMatch` genérico da frente E pela entrada `@countries/game-kit/online`, sem mudá-lo. Se precisar de outra prop, descreve no relatório, e o tech lead a acrescenta antes da onda 4.
- **H e I (onda 3):** I chama `parseMatchMessage(game, data)` e o `answer` de H com a ação já validada; H não lê JSON.
- **J e K (onda 4):** K escreve os testes pelos textos das specs e pela rota `/jogos/mapa/online`; J cria a rota.

Fica com o tech lead: arquivar a mudança anterior, a sincronização site → API (`npm run sync:game`), as verificações gerais de cada onda (`npx nx run-many -t lint test`; na API, `npm run check`), o `npm run e2e:online`, as publicações na ordem do Migration Plan, marcar as tarefas e tudo o que pede o usuário (a tarefa 8.4 anterior, confirmar as publicações e a partida de teste 6.4). Caminho crítico: A → E → sincronização → G → J/K → onda 5.

## 0. Antes de começar

- [x] 0.1 Arquivar `add-online-flag-match` depois da tarefa 8.4 dela, e conferir que `openspec/specs/online-match` e `openspec/specs/online-matchmaking` existem

## 1. Online comum no `game-kit` (só mudança de lugar)

- [x] 1.1 Criar `game-kit/src/lib/online/protocol.ts` com o que não depende do jogo (fila, erros, ping, prazos, `MatchTicket`, `OpponentStatus`, `FinalScore`, `MatchOutcome`, `FinishReason`, `PROTOCOL_VERSION`, `MatchView` genérico); `flag-quiz/src/lib/online/protocol.ts` passa a reexportar dele e a definir só as ações e a pergunta atual das bandeiras. Verificar: `npx nx run-many -t lint test -p game-kit flag-quiz`
- [x] 1.2 Mover `MatchClient`, `useMatch`, `useNow` e os testes para o `game-kit`, genéricos no caminho da fila, na chave do `sessionStorage` e no `applyLocally`. Verificar: `match-client.spec.ts` passa no `game-kit`, com um caso de chave por jogo
- [x] 1.3 Extrair de `OnlineMatch.tsx` um `OnlineMatch` genérico no `game-kit` (busca, contagem, cronômetro, andamento, espera, avisos, resultado), que recebe a tela da pergunta e a linha da revisão; as bandeiras passam a usá-lo. Verificar: `OnlineMatch.spec.tsx` e as stories passam sem mudar o que testam
- [x] 1.4 Criar a entrada `@countries/game-kit/online` (alias no `tsconfig.base.json`) e conferir que `/jogos/bandeiras` não a baixa. Verificar: `npx nx build web` e busca do módulo no bundle da rota
- [x] 1.5 Atualizar `game-kit/AGENTS.md` (seção "Modo online") e `flag-quiz/AGENTS.md` (o que ficou e o que saiu). Verificar: `npx nx run-many -t lint test build`, `npx nx e2e web-e2e` e `npm run e2e:online` passam

## 2. Bandeiras online só com soberanos

- [x] 2.1 Fazer a API sortear a partida de bandeiras com `sovereignOnly: true` (grupo 2 da API) e mudar o resumo da espera para "países soberanos do nível médio". Verificar: teste de que as 10 respostas e todos os distratores são soberanos, e cenários da spec `online-match`
- [x] 2.2 Usar `/queue/flags` nas bandeiras, depois de a API com filas por jogo estar publicada (grupo 3 da API). Verificar: `npm run e2e:online` passa, e um teste do `MatchClient` confere o caminho

## 3. Regras e contrato do mapa

- [x] 3.1 Criar `map-globe/src/lib/online/protocol.ts` (ações `guess` e `give-up`, `continue`, `MapCurrentQuestion` com códigos dos erros, reexporta `MATCH_MAX_ATTEMPTS` de `config.ts`), só tipos e constantes. Verificar: `npx nx lint map-globe` e `tsc`
- [x] 3.2 Exportar de `config.ts` a configuração online do mapa (médio + `sovereignOnly` + `globeCatalog`, 3 tentativas, "Bandeira e nome"). Verificar: teste de que o conjunto tem mais de 10 países, todos soberanos, sem `GB-*`, `GL` ou `PR`
- [x] 3.3 Escrever `online/optimistic.ts` do mapa com o `roundReducer` do mapa (`guess` = `tap` + `confirm`). Verificar: testes de acerto, erro, terceiro erro, "Não sei", país já errado e `continue` com a próxima pergunta
- [x] 3.4 Rodar `npm run sync:game` no `countries-api` com a lista nova (grupo 4 da API). Verificar: `npm run check` lá passa

## 4. Telas online do mapa

- [x] 4.1 `MapOnlineQuestion.tsx`: `GlobeScreen` + `GlobeRound` ligados à visão da partida, com cronômetro e andamento do adversário no cabeçalho, pontos no feedback e nomes dos erros tirados do mapa. Verificar: testes com o globo falso (selecionar, trocar, confirmar, errar 3 vezes, "Não sei", pontos) e stories de cada estado, nos dois temas
- [x] 4.2 Começar a carregar o globo quando a dupla é formada, não na primeira pergunta, sem baixar o three.js na fila. Verificar: teste de que a fila não importa `globe-scene` e de que a contagem já monta o globo
- [x] 4.3 Revisão do resultado com bandeira e nome dos países errados. Verificar: teste e story do resultado
- [x] 4.4 `fake-api.ts` do mapa e a entrada `@countries/map-globe/online`. Verificar: `OnlineMatch` do mapa testado do começo ao fim com a API falsa, incluindo queda e volta
- [x] 4.5 `map-globe/AGENTS.md`: seção "Modo online" (arquivos, regras, lista do que a API copia). Verificar: revisão do texto contra o código

## 5. App e página inicial

- [x] 5.1 `online: true` no mapa em `games.ts`, rota `apps/web/src/app/jogos/mapa/online` e "Jogar sozinho" na espera levando a `/jogos/mapa`. Verificar: e2e da página inicial com os dois cartões em 320, 412 e 1280 px, nomes acessíveis e navegação
- [x] 5.2 Atualizar os e2e que procuram "Jogar" no cartão do mapa. Verificar: `npx nx e2e web-e2e` passa
- [x] 5.3 E2e do mapa online com a API simulada no Playwright: fila, contagem, resposta no globo, erro, fim e resultado. Verificar: `npx nx e2e web-e2e`
- [x] 5.4 Partida do mapa em `apps/web-e2e/online/` contra a API de verdade, com dois navegadores, e conferência de que uma busca de bandeiras e uma do mapa não se juntam. Verificar: `npm run e2e:online`
- [x] 5.5 Atualizar `AGENTS.md` da raiz, `apps/web/AGENTS.md` e o `README.md` ("Países no mapa" também online). Verificar: revisão do texto

## 6. Integração

- [x] 6.1 `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `npm run e2e:online` passam
- [x] 6.2 `openspec validate add-online-map-match --strict` passa
- [x] 6.3 Publicar na ordem do Migration Plan: API com filas por jogo, site das bandeiras, API com o mapa, site com o mapa
- [ ] 6.4 Com o usuário, jogar uma partida do mapa entre um computador e um celular; verificar tempo, andamento do adversário, tentativas e resultado nos dois

## Workflow follow-up

- Arquivar esta mudança e `add-map-match`, no `countries-api`, depois da tarefa 6.4.
