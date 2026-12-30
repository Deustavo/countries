# Proposal

## Why

Em "Escrever o nome", o nome errado continua no campo, e o usuário precisa apagá-lo antes de tentar outro.

## What Changes

- Depois de um nome errado, se ainda há tentativas, o campo fica vazio e com o foco.
- Na última tentativa, o nome errado continua no campo, ao lado da resposta correta.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz`: o campo esvazia a cada tentativa errada que não é a última.

## Impact

`TypeNameQuestion` (`libs/games/flag-quiz`) e seus testes.
