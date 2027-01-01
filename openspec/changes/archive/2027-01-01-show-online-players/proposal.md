# Proposal

## Why

Quem aciona "Jogar online" não sabe se há alguém do outro lado, nem se o servidor está no ar: só descobre depois de esperar na fila ou de ver o aviso de indisponível. O botão pode dizer isso antes.

## What Changes

- O botão "Jogar online" de cada cartão ganha uma segunda linha menor, como a da dificuldade em "Jogar sozinho": **"X jogadores online"**, com quem procura ou joga uma partida daquele jogo agora.
- Com o servidor fora do ar, o botão fica **desabilitado**, e a segunda linha diz **"Servidor offline"**. Ele volta sozinho quando o servidor responde.
- A página inicial consulta a API ao abrir e uma vez por minuto enquanto está visível.
- A API ganha a consulta `/players` (mudança irmã `add-player-count`, no `countries-api`).

Fora do escopo: contar quem joga sozinho ou só visita o site, mostrar o número na espera da fila, atualização em tempo real.

## Capabilities

### New Capabilities

- `online-players`: o que o site sabe e mostra sobre o servidor online antes de entrar na fila: quantas pessoas, se está no ar e quando isso é atualizado.

### Modified Capabilities

- `games-hub`: o botão "Jogar online" passa a ter duas linhas e um estado desabilitado.

## Impact

- `libs/games/game-kit`: tipo da resposta no contrato comum e uma entrada nova e leve, `@countries/game-kit/online/players`, para a página inicial não baixar o modo online.
- `libs/ui`: nenhum componente novo. A variação de duas linhas já existe (`shape: 'stacked'` com `ButtonCaption`); falta a story dela em `secondary` desabilitado.
- `apps/web`: cartão da página inicial e `games.ts`, que passa a dizer o jogo na API.
- `apps/web-e2e`: sem API, o botão fica desabilitado. Os testes que o acionam passam a simular `/players`.
- `countries-api`: precisa ser publicada **antes** do site.
- Depende de `add-online-map-match`, ainda ativa, que muda o mesmo requisito de `games-hub`: arquivá-la antes de aplicar esta.
