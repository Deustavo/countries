# Tasks

As tarefas da API estão em `countries-api/openspec/changes/add-player-count/tasks.md`; aqui elas aparecem com o prefixo `API` (por exemplo, `API 1.1`). Esta seção "Execução" vale para as duas mudanças.

## Execução

Quem aplica é o **tech lead**: em cada onda, dispara numa mesma mensagem um subagente `openspec-worker` por frente, com as tarefas, os arquivos da frente, o que as outras fazem e como verificar. Ao fim da onda, revisa, confere que cada frente ficou nos seus arquivos, roda as verificações da onda, integra e só então marca as tarefas (nos dois `tasks.md`). Caminhos do site são relativos a `countries-front/`; os da API, a `countries-api/`.

| Onda | Frente | Tarefas | Só esta frente muda | Depende de |
| --- | --- | --- | --- | --- |
| 0 | Tech lead | 0.1 | `openspec/` dos dois repositórios | `add-online-map-match` e `add-map-match` concluídas, com o usuário |
| 1 | A · contrato e consulta | 1.1, 1.2 | `libs/games/game-kit/`, `tsconfig.base.json` | onda 0 |
| 1 | B · contagem nas filas | API 1.1, API 1.2, API 1.3 | API `src/match/players.ts`, `src/objects/`, `src/log.ts`, `test/players.spec.ts`, `test/player-count.spec.ts` | onda 0 |
| 1 | C · story do botão | 2.1 | `libs/ui/src/lib/button/`, `libs/ui/AGENTS.md` | onda 0 |
| 1 | D · e2e com `/players` simulado | 4.1 | `apps/web-e2e/src/` | onda 0 |
| 2 | Tech lead | API 2.1 | API `vendor/` | A, B |
| 2 | E · rota na API | API 2.2, API 2.3 | API `src/http/`, `wrangler.jsonc`, tipos gerados, `test/players-route.spec.ts` | B, sincronização da onda 2 |
| 2 | F · botão na página inicial | 3.1, 3.2 | `apps/web/src/` | A |
| 3 | G · e2e do botão | 4.2, 4.3 | `apps/web-e2e/` | D, E, F |
| 3 | H · documentação | 3.3, API 3.1 | `AGENTS.md` da raiz, `README.md`, `apps/web/AGENTS.md`, API `AGENTS.md`, `README.md` e `docs/operacao.md` | E, F |
| 4 | Tech lead | 5.1, 5.2, API 3.2, API 3.3, 5.3 | — | ondas 1 a 3 |

Combinados entre frentes paralelas, para não precisarem esperar umas pelas outras:

- **A, B e E:** a resposta é `{ players: { flags: number, map: number } }`; as chaves são os nomes dos jogos na API. B expõe `countPlayers(): Promise<number>` no `QueueObject`, e E a chama.
- **A e F:** F usa só `createPlayersStore` e `playersLabel`, de `@countries/game-kit/online/players`. Se precisar de outra coisa, descreve no relatório.
- **D e F:** `mockPlayers(page, players | 'offline')`, em `apps/web-e2e/src/match-api.ts`. Simular a rota antes de o site consultá-la não muda nada, então D termina sem F.
- **G e H:** textos exatos da spec ("X jogadores online", "Servidor offline").

Fica com o tech lead: arquivar as mudanças anteriores, a sincronização site → API (`npm run sync:game`), as verificações gerais de cada onda (`npx nx run-many -t lint test`; na API, `npm run check`), as publicações, marcar as tarefas e tudo o que pede o usuário (confirmar as publicações e a conferência 5.3). Caminho crítico: A → sincronização → E → G → onda 4.

## 0. Antes de começar

- [x] 0.1 Arquivar `add-online-map-match` e, na API, `add-map-match`, depois das tarefas que faltam nelas. Verificar: o requisito "Jogar online no cartão" de `openspec/specs/games-hub/spec.md` cita os dois jogos, e `openspec validate show-online-players --strict` passa

## 1. Consulta no `game-kit`

- [x] 1.1 Acrescentar `PLAYERS_PATH` e `PlayersResponse` a `src/lib/online/protocol.ts`, sem mudar `PROTOCOL_VERSION`. Verificar: `npx nx run-many -t lint test -p game-kit flag-quiz map-globe`
- [x] 1.2 Criar `src/lib/online/players.ts` (`createPlayersStore`, `playersLabel`), a entrada `@countries/game-kit/online/players` com o alias em `tsconfig.base.json`, e documentá-la em `game-kit/AGENTS.md`. Verificar: `players.spec.ts`, com `fetch` e relógio falsos, cobre singular, plural, zero e milhar; resposta certa, inválida, com erro, lenta e 429; sem `apiUrl`; intervalos de 60 s e 20 s; página oculta e de volta; um pedido só com dois assinantes; parada sem assinantes

## 2. Botão no design system

- [x] 2.1 Acrescentar a story `stacked` em `secondary` com `aria-disabled`, também na capa, e citar em `libs/ui/AGENTS.md` a legenda que diz por que o botão está desabilitado. Verificar: `npx nx test-storybook ui` e `npm run test:storybook:light` passam

## 3. Página inicial

- [x] 3.1 Trocar `online: true` por `online: 'flags'` e `online: 'map'` em `games.ts`. Verificar: `npx nx lint web` e `npx nx build web`
- [x] 3.2 Criar `src/online-button.tsx` e usá-lo em `page.tsx` no lugar do link atual, com os estados `checking`, `online` e `offline`, a descrição acessível e o foco mantido na troca. Verificar: `npx nx build web` passa, a página inicial continua estática, e os três estados aparecem certos no navegador com a API ligada e desligada
- [x] 3.3 Atualizar `apps/web/AGENTS.md` (registro de jogos, botão, sem API o botão fica desabilitado), `AGENTS.md` da raiz (entrada nova) e `README.md` (rodar a API para jogar online). Verificar: revisão do texto contra o código

## 4. Testes e2e

- [x] 4.1 Criar `mockPlayers` em `apps/web-e2e/src/match-api.ts` e usá-lo em todos os testes que acionam ou medem "Jogar online" (`home`, `online-match`, `online-map-match` e os que mais o encontrarem). Verificar: `npx nx e2e web-e2e` passa antes de o botão mudar
- [x] 4.2 Testar em `home.spec.ts`: número, singular, offline sem navegar por clique e teclado, volta do servidor com o relógio do Playwright, foco mantido, nome e descrição acessíveis, mesmo tamanho nos três estados, uma linha só em 320, 412 e 1280 px, e que a página inicial continua sem baixar o modo online. Ajustar o teste que espera descrição vazia. Verificar: `npx nx e2e web-e2e`
- [x] 4.3 Em `apps/web-e2e/online/`, com a API de verdade, conferir que a página inicial passa a contar quem entra na fila num segundo navegador e deixa de contar quem cancela. Verificar: `npm run e2e:online`

## 5. Integração

- [x] 5.1 `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `npm run e2e:online` passam
- [x] 5.2 `openspec validate show-online-players --strict` passa
- [ ] 5.3 Publicar o site depois da API (`API 3.3`), com a confirmação do usuário. Verificar: no site publicado, o número sobe com uma busca aberta em outro aparelho, e as bandeiras e o mapa contam separados

## Workflow follow-up

- Arquivar esta mudança e `add-player-count`, no `countries-api`, depois da tarefa 5.3.
