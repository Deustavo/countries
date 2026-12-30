# Proposal

## Why

O site vai ganhar o jogo "Países no mapa". Anunciá-lo na página inicial mostra que há mais por vir, sem prometer algo que já funcione.

## What Changes

- A lista da página inicial ganha, depois de "Bandeiras", o cartão "Países no mapa", inativo e com "Em breve" no lugar dos botões.
- O nome do site no cabeçalho passa a ser "Countries", e o subtítulo da página inicial, "Joguinhos para te ajudar a decorar os países".

Fora do escopo: o jogo do mapa em si e a rota dele.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities
- `games-hub`: a lista passa a aceitar jogos anunciados, ainda indisponíveis.

## Impact

- `libs/ui`: `GameCard` ganha `inactive`; ícone novo `MapIcon`.
- `apps/web`: `games.ts`, página inicial e `AGENTS.md`.
- `apps/web-e2e`: `home.spec.ts`.
