# Proposal

## Why

"Países no mapa" está anunciado como "Em breve", e a prova de conceito do globo 3D mostrou que ele funciona no computador e em tela de celular emulada. Falta transformá-la em jogo completo, com a mesma liberdade de configuração do jogo de bandeiras.

## What Changes

- **Jogo "Países no mapa"**: um globo 3D que gira e dá zoom. Cada pergunta mostra uma bandeira e um nome; o jogador toca no país correspondente e confirma a escolha. O país certo fica verde, o errado, vermelho, e o globo gira até a resposta.
- **Toque de confirmação**: o primeiro toque só seleciona o país. A resposta vale ao acionar "Confirmar" ou tocar de novo no mesmo país; até lá, dá para trocar.
- **Países pequenos tocáveis**: países minúsculos na tela ganham um marcador.
- **Configuração da rodada**, em `/jogos/mapa/configurar`: o que a pergunta mostra (bandeira e nome, só a bandeira ou só o nome), continentes, só soberanos, tamanho da rodada (com infinita), tentativas por pergunta e escolha de países um a um.
- **Dificuldade**: "Fácil", "Médio", "Difícil" e "Customizado", com o mesmo funcionamento e as mesmas listas de países do jogo de bandeiras. A escolha é guardada separada para cada jogo.
- **Página inicial**: o cartão deixa de ser "Em breve", ganha "Jogar" (com a dificuldade) e a engrenagem, e a ilustração passa a ser um mapa-múndi.
- **Código comum aos jogos**: configuração, dificuldade, gravação e folha saem do jogo de bandeiras para uma lib compartilhada, sem mudar o comportamento dele nem o que está guardado.

Fora do escopo: mostrar nomes no mapa, relevo ou imagens de satélite, capitais e recordes. O ícone do site (favicon) não muda.

## Capabilities

### New Capabilities

- `map-globe`: a rodada do jogo "Países no mapa": globo, gestos, escolha do país, tentativas, feedback, rodada infinita, resultado e acessibilidade.
- `map-globe-setup`: a configuração e os níveis de dificuldade do jogo "Países no mapa", e como a escolha é lembrada.

### Modified Capabilities

- `games-hub`: "Países no mapa" passa de anunciado a disponível, com configuração, dificuldade e um mapa-múndi na ilustração.
- `visual-identity`: a pergunta no globo ocupa a tela inteira, e não uma folha de papel.

## Impact

- `libs/games/map-globe` (nova): jogo, a partir do código da prova de conceito (worktree `countries-globo-poc`, branch `poc/globo-3d`).
- `libs/games/game-kit` (nova): código comum aos jogos, com regra própria de dependência no ESLint.
- `libs/games/flag-quiz`: passa a usar o `game-kit`.
- `apps/web`: rotas, registro de jogos, cartão, mapa (`public/globe/`) e `AGENTS.md`.
- `apps/web-e2e`: testes do jogo novo e do cartão.
- `tools/scripts/generate-globe.ts` (novo): gera o mapa do globo e o mapa-múndi do cartão.
- Dependências novas: `three` e `topojson-client` (site); `world-atlas` e tipos (desenvolvimento).
