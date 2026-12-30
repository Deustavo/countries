# Proposal

## Why

Ao acionar "Começar", a rodada abre, mas o endereço continua em `/jogos/bandeiras/configurar`. Recarregar a página volta à configuração, em vez de seguir jogando.

## What Changes

- "Começar" leva o endereço para `/jogos/bandeiras`.
- "Mudar configuração", no resultado, leva o endereço para `/jogos/bandeiras/configurar`.
- O título da aba acompanha o endereço.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz-setup`: o endereço e o título acompanham a troca entre a configuração e a rodada.

## Impact

`FlagQuizGame` (`libs/games/flag-quiz`), as duas rotas do jogo (`apps/web`) e os testes e2e.
