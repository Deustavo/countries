# Design

## Context

O modo online de bandeiras (mudança `add-online-flag-match`) está pronto e publicado. Motivação em `proposal.md`; comportamento em `specs/`.

O que existe e pesa no desenho:

- **Site:** tudo do modo online está em `libs/games/flag-quiz/src/lib/online/`: o contrato (`protocol.ts`), a conexão (`MatchClient`, sem React), a resposta imediata (`optimistic.ts`), `useMatch` e as telas (`OnlineMatch.tsx`: busca, contagem, pergunta, espera, resultado e avisos). Um jogo não importa outro, então `map-globe` não pode usar nada disso onde está.
- **API (`countries-api`):** `src/match/` importa direto o `round-state` das bandeiras; a fila é um só `QueueObject` (`idFromName('global')`), em `/queue`; a partida, em `/matches/:id`.
- **Mapa:** o reducer da rodada (`round-state.ts`) já é puro e sem three.js, com `tap` (seleciona), `confirm`, `give-up` e `continue`, e tentativas por `maxAttempts`. O que foi tocado vem do globo, no navegador (`pickArea`). O globo usa códigos ISO de 2 letras; 5 áreas dele (`BL`, `HM`, `MF`, `PM`, `WF`) ficam fora do catálogo.

## Goals / Non-Goals

**Goals:**
- Uma só implementação da fila, da conexão, do cronômetro e das telas de espera e resultado, usada pelos dois jogos.
- As regras do mapa, como as das bandeiras, numa só implementação, usada pelo site e pela API.
- A página de bandeiras já aberta continua funcionando durante e depois da publicação.

**Non-Goals:**
- Impedir trapaça de quem inspeciona a página. A pergunta mostra o nome do país: quem lê o código sabe a resposta. O servidor impede pontos falsos, tempo falso e ver os países seguintes.
- Partida entre jogos diferentes ou escolha de regras online.

## Decisions

### 1. O que não depende do jogo vai para o `game-kit`

Sai de `flag-quiz/src/lib/online/` para `game-kit/src/lib/online/`:

- `protocol.ts` comum: fila, erros, `PING`/`PONG`, prazos, `MatchTicket`, `OpponentStatus`, `FinalScore`, `MatchOutcome`, `FinishReason`, `PROTOCOL_VERSION` e um `MatchView` genérico no que cada jogo põe em `you.current` e em `mistakes`.
- `MatchClient` e `useMatch`, genéricos: recebem o caminho da fila, a chave do `sessionStorage` e a função que aplica uma ação na tela (`applyLocally`).
- Um `OnlineMatch` genérico, com busca, contagem, cronômetro, andamento do adversário, espera pelo outro, avisos e resultado, que recebe do jogo a tela da pergunta e a linha de cada erro na revisão.

Cada jogo fica com o seu contrato (as ações e a pergunta atual), o `applyLocally` e a tela da pergunta. A entrada `@countries/game-kit/online` evita que o jogo sozinho baixe isso.

Alternativas: copiar as telas online para `map-globe` (duas cópias de 900 linhas, que vão divergir) ou criar uma lib nova `online-kit` (mais uma tag e mais uma regra de fronteira, para o que já é o papel do `game-kit`).

As bandeiras mudam só de lugar; os testes existentes (`match-client.spec.ts`, `OnlineMatch.spec.tsx`, `optimistic.spec.ts`) vão junto e continuam valendo.

### 2. Contrato do mapa

Em `libs/games/map-globe/src/lib/online/protocol.ts`:

- Ações: `{ type: 'guess', code }` e `{ type: 'give-up' }`, com `question` e `id`, como nas bandeiras, mais `continue`.
- **A seleção não sai do navegador.** Tocar e trocar de país é só da tela; quando o jogador confirma, o site manda `guess` com o código. Na API, `guess` vira `tap` seguido de `confirm` no mesmo reducer, com o relógio dela, então `CONFIRM_DELAY` (que evita o toque duplo) continua sendo só uma regra da tela.
- A pergunta atual (`MapCurrentQuestion`) leva o país perguntado (`code`, `name`), as tentativas restantes, os **códigos** dos países errados, a resposta e os pontos.
- **Nomes não viajam do site para a API.** O reducer guarda `Pick = { code, name }`; a API preenche o nome pelo catálogo e, para as 5 áreas fora dele, devolve só o código. A tela tira o nome do próprio mapa (`world.json`), que já tem as 242 áreas. Assim a API nunca ecoa um texto escolhido pelo cliente.

`PROTOCOL_VERSION` continua 1: as mensagens das bandeiras ficam iguais, e o mapa é uma rota nova.

### 3. Fila por jogo

- Rotas: `/queue/flags` e `/queue/map`. `/queue` continua como nome antigo de `/queue/flags`, para as páginas de bandeiras abertas antes da publicação; sai numa mudança futura.
- Um `QueueObject` por jogo, `idFromName(game)`. O das bandeiras continua com o nome `'global'`, para quem está esperando na hora da publicação não perder o lugar.
- O `matched` leva o `matchId`, como hoje. A partida guarda de qual jogo é (`game`), e o `MatchObject` escolhe as regras por esse campo. Uma partida gravada antes da publicação, sem `game`, é de bandeiras.
- O direito de voltar à frente da fila só vale na fila do jogo da partida desfeita.

Alternativa: o jogo ir na mensagem `search`. Não serve, porque a conexão já precisa estar no objeto da fila certa antes da primeira mensagem.

### 4. Regras na API por jogo

`src/match/` passa a ter uma interface de regras (`GameRules`): sortear as 10 perguntas, iniciar a rodada, aplicar uma ação, dizer se a pergunta acabou e se acertou, a janela do bônus, a pergunta atual vista pelo jogador e os erros do resultado. `match.ts` e `view.ts` ficam genéricos; `flags.ts` e `map.ts` implementam a interface com os arquivos copiados do site. `points.ts` recebe a janela do bônus: 10 ou 20 segundos nas bandeiras, conforme o tipo; 20 segundos no mapa, porque achar um país no globo leva mais tempo que escolher entre quatro opções.

A validação (`src/protocol/messages.ts`) ganha um esquema de mensagem por jogo; o `MatchObject` usa o do jogo da partida. Uma ação de bandeiras numa partida de mapa é mensagem inválida, e vice-versa.

### 5. Países e tentativas

- **Bandeiras:** `{ ...levelConfig('medium'), sovereignOnly: true }`. Respostas e opções erradas saem do mesmo conjunto, então nenhum território aparece nem como distrator. "Escrever o nome" continua com 2 tentativas.
- **Mapa:** `globeCatalog` + `levelConfig('medium')` do mapa + `sovereignOnly: true`, com `maxAttempts` fixo em 3 (o médio do jogo sozinho tem 2). A pergunta é sempre "Bandeira e nome".
- `sovereignOnly` já existe no `game-kit` e só filtra pelo campo `sovereign` do catálogo. O conjunto soberano do médio tem bem mais que 10 países; um teste confere.

### 6. No site

- `map-globe/src/lib/online/`: `protocol.ts`, `optimistic.ts` (o mesmo `roundReducer` do mapa), `MapOnlineQuestion.tsx` (o `GlobeScreen` e o `GlobeRound` de hoje, sem estado próprio, ligados à visão da partida) e o `fake-api` para testes e stories. Entrada `@countries/map-globe/online`.
- Nas telas do globo, o cronômetro e o andamento do adversário entram no cabeçalho, no lugar da barra de progresso. O three.js continua carregado só quando o globo monta: a espera na fila não o baixa.
- A credencial fica no `sessionStorage`, numa chave por jogo (`countries:map-globe:match`), para uma partida de bandeiras não ser retomada na página do mapa.
- `apps/web`: `online: true` no mapa, em `games.ts`, e a rota `/jogos/mapa/online`.

### 7. Cópia para a API

`tools/sync-game.mjs` passa a copiar também: `game-kit/src/lib/online/protocol.ts`, `map-globe/src/lib/config.ts`, `round.ts`, `round-state.ts`, `colors.ts` (o reducer importa um tipo dele) e `online/protocol.ts`. O `AGENTS.md` do mapa ganha a mesma seção "Modo online" das bandeiras, com essa lista.

## Segurança

Explicado sem jargão: a API continua decidindo tudo o que importa (se acertou, quanto tempo levou, quantos pontos), e o site só mostra.

| O que muda | Risco | Medida |
| --- | --- | --- |
| Rota nova `/queue/map` | Mais uma porta para abusar | Passa pelas mesmas conferências de `/queue`, na mesma ordem: método, WebSocket, origem e limite por IP. Caminho fora da lista responde 404 |
| Mensagem nova `guess` | Texto ou código inventado | `z.strictObject` com `code` em `^[A-Z]{2}$`, `question` de 0 a 99 e `id` limitado. Um código que não existe no mapa só conta como erro, e o que volta ao site é o próprio código, nunca um texto livre |
| Resposta fora de hora | Responder depois do tempo, a pergunta errada ou duas vezes | Mesmas regras das bandeiras: `current()` aplica o prazo antes, a pergunta tem de ser a atual, e o `id` repetido é ignorado |
| Mensagem de um jogo na partida do outro | Confundir as regras | Cada partida valida com o esquema do seu jogo; o resto é mensagem inválida e conta para o freio de insistência |
| Pontos falsos | Cliente dizer que acertou | O contrato do mapa não tem campo de acerto, tempo ou pontos; a API corrige pelo código e marca o tempo com o relógio dela |
| Ver o adversário | Saber onde ele tocou | `viewFor` continua campo a campo; do adversário só saem posição, fim e conexão |

- **Dado novo guardado:** só o campo `game` na partida, e, no mapa, os códigos errados de cada pergunta. Nada que identifique alguém. Tudo é apagado 10 minutos depois do fim, como hoje.
- **Limites:** os mesmos (30 conexões por minuto por IP, 1 KB e 20 mensagens por segundo por conexão, 6 conexões por partida). Cada fila tem o seu teto de 500 conexões.
- **Plano gratuito:** uma partida do mapa manda no máximo uns 50 mensagens por jogador (10 países, até 3 tentativas, "Continuar"), parecido com as bandeiras; 20 mensagens contam como 1 pedido. Gravações: uma por ação, como hoje. A duração é a mesma, 2 minutos. Os dois jogos dividem o mesmo limite de cerca de 800 partidas por dia; passado ele, o modo online dos dois para até 0h UTC, sem cobrança.

## Risks / Trade-offs

- [Dividir pouca gente em duas filas: mais buscas sem adversário] → "Jogar sozinho" aparece depois de 1 minuto, como hoje. Se a espera virar problema, uma mudança futura pode mostrar quantas pessoas procuram em cada jogo.
- [Mover o online das bandeiras para o `game-kit` pode quebrar o que funciona] → É o primeiro grupo de tarefas, só mudança de lugar, com os testes atuais e o `e2e:online` passando antes de começar o mapa.
- [Celular lento: o globo demora a aparecer depois da contagem, e o tempo já corre] → O globo começa a carregar quando a dupla é formada, durante a contagem, e não na primeira pergunta.
- [A janela de 20 segundos pode ser curta ou longa demais] → É uma constante em `points.ts`, fácil de ajustar depois de partidas reais.
- [A página do mapa pede a fila antes da API nova estar publicada] → A API é publicada antes do site (Migration Plan).

## Migration Plan

1. Arquivar `add-online-flag-match` (falta a tarefa 8.4, a partida de teste entre aparelhos).
2. Site: mover o online para o `game-kit` e mudar as bandeiras para soberanos; `npm run sync:game` e publicar a API com as filas por jogo; conferir que as bandeiras continuam jogáveis no site publicado.
3. Publicar a API com a partida do mapa. `/queue/map` funciona, mas nenhuma página a usa ainda.
4. Publicar o site com o botão "Jogar online" no mapa.
5. Jogar uma partida do mapa entre dois aparelhos.

Para voltar atrás: tirar `online` do mapa em `games.ts` esconde o botão; `wrangler rollback` volta a API. `/queue` continua servindo as bandeiras em qualquer versão. Não há dados para migrar.
