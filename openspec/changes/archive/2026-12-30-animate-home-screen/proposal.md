# Proposal

## Why

As telas do jogo sobem ao abrir e descem ao fechar, mas a página inicial aparece e some de repente.

## What Changes

- Ao abrir a página inicial, os elementos sobem de baixo da tela, um pouco depois um do outro.
- Ao sair para o jogo ou a configuração, a página inicial desce e só depois a outra tela sobe.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `visual-identity`: passa a definir a entrada e a saída da página inicial.

## Impact

Página inicial (`apps/web`), `GameSheet` (`flag-quiz`), que passa a usar o movimento compartilhado em `libs/ui`, e testes e2e.
