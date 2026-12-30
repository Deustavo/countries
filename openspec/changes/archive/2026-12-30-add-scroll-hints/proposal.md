# Proposal

## Why

Em telas mais baixas, a configuração da rodada não cabe inteira, e nada avisa que há mais itens fora da tela. A seção "Escolher bandeiras" pode passar despercebida atrás do rodapé fixo.

## What Changes

- Enquanto houver itens abaixo da área visível, aparece um esmaecido com uma seta para baixo, logo acima do rodapé.
- Enquanto houver itens acima, aparece o mesmo aviso no topo da tela, com a seta para cima.
- Quando tudo cabe na tela, nenhum aviso aparece.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz-setup`: avisos de que há mais conteúdo acima ou abaixo.

## Impact

Novo componente `ScrollHint` (`libs/ui`), `FlagQuizSetup` (`libs/games/flag-quiz`) e seus testes.
