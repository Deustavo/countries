# Proposal

## Why

O usuário quer que o jogo "Bandeiras" se chame "Bandeiras do mundo" e que o cartão dele fique mais limpo, com a ilustração em destaque.

## What Changes

- O jogo passa a se chamar "Bandeiras do mundo" no cartão, nos nomes acessíveis dos botões e no título da aba.
- O cartão perde a descrição, e a ilustração cresce para ocupar o espaço. O cartão continua quadrado.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `games-hub`: nome do jogo e cartão sem descrição.
- `visual-identity`: a ilustração ocupa a altura que sobra do cartão.

## Impact

`GameCard` (`libs/ui`), registro de jogos e página inicial (`apps/web`) e testes e2e.
