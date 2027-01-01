# Proposal

## Why

"Países no mapa" só pode ser jogado sozinho, enquanto "Bandeiras do mundo" já tem partidas online contra outra pessoa. A fila, a partida, o cronômetro e os pontos já existem e funcionam; falta a API e o site conhecerem um segundo jogo.

## What Changes

- **Página inicial**: o cartão "Países no mapa" passa a ter "Jogar sozinho" e "Jogar online", como o de bandeiras.
- **Fila própria**, em `/jogos/mapa/online`: abre já procurando e junta só quem quer jogar no mapa. Quem procura bandeiras não cai numa partida de mapa, e vice-versa.
- **Partida online no globo**: dois jogadores, os mesmos 10 países, na mesma ordem, cada um no próprio ritmo, em até 2 minutos. A pergunta mostra a bandeira e o nome; cada país tem 3 tentativas; tocar seleciona e confirmar responde, como no jogo sozinho. Acertar mais rápido vale mais pontos.
- **Países da partida do mapa**: os do nível médio que são **soberanos** (sem territórios nem as nações do Reino Unido).
- **Bandeiras online também só com países soberanos**: a partida de bandeiras passa a sortear só os países soberanos do nível médio. O jogo sozinho não muda.
- Andamento do adversário, volta depois de uma queda, abandono, espera longa, indisponibilidade e resultado funcionam como nas bandeiras. No resultado do mapa, a revisão mostra os países errados.
- **API**: passa a ter uma fila por jogo e a conduzir partidas dos dois jogos, com validação e testes de abuso das mensagens novas.

Fora do escopo: escolher o que a pergunta mostra, o nível ou as tentativas online; partida entre jogos diferentes; partida por link; revanche; ranking.

## Capabilities

### New Capabilities

- `map-globe-online`: a partida online no globo: países sorteados, pergunta, tentativas, resposta no globo, pontos e revisão no resultado.

### Modified Capabilities

- `games-hub`: o cartão "Países no mapa" também tem "Jogar online".
- `online-matchmaking`: a fila passa a ser por jogo, com página e resumo das regras de cada um.
- `online-match`: a partida de bandeiras passa a usar só países soberanos do nível médio.

As garantias da API (`match-api`, `match` e `queue`, no `countries-api`) mudam numa mudança irmã, `add-map-match`, no repositório da API.

## Impact

- `libs/games/game-kit`: recebe a parte do modo online que não depende do jogo (conexão, fila, contagem, cronômetro, andamento do adversário, avisos, resultado e o contrato comum), hoje em `libs/games/flag-quiz/src/lib/online/`.
- `libs/games/flag-quiz`: passa a usar o que foi para o `game-kit`; o sorteio online fica só com soberanos.
- `libs/games/map-globe`: telas online do globo, contrato próprio das mensagens e entrada `@countries/map-globe/online`.
- `apps/web`: rota `/jogos/mapa/online`, `online: true` no cartão do mapa e `AGENTS.md`.
- `apps/web-e2e`: testes do cartão, da partida do mapa com API simulada e do `e2e:online` com a API de verdade.
- `countries-api`: fila por jogo, partida do mapa, arquivos novos em `tools/sync-game.mjs`, validação e testes. Precisa ser publicada antes do site.
- O limite diário do plano gratuito passa a ser dividido entre os dois jogos.
- A mudança `add-online-flag-match` precisa ser arquivada antes desta, porque esta modifica as specs que ela cria.
