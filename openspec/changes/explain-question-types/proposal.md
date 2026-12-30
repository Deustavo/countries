# Proposal

## Why

Na configuração, os tipos de pergunta têm só o nome. Quem ainda não jogou não sabe o que cada um pede antes de marcá-lo.

## What Changes

- "Tipos de pergunta" ganha um botão "?" ao lado do título.
- O botão abre uma janela com uma etapa por tipo: nome, exemplo ilustrado e explicação, com "Voltar" e "Próximo".

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz-setup`: ajuda sobre os tipos de pergunta.

## Impact

Novos `StepsDialog` e `HelpIcon` em `libs/ui`; `FlagQuizSetup` e o novo `QuestionTypesHelp` em `libs/games/flag-quiz`; teste e2e novo. Nada muda na rodada nem na configuração guardada.
