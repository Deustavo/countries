# Proposal

## Why

A lista "Escolher bandeiras" é a última da configuração. Ao abri-la, o conteúdo aparece abaixo da parte visível da tela, e o usuário precisa rolar para usá-la.

## What Changes

- Ao abrir "Escolher bandeiras", a página rola até o título da lista ficar no topo da tela.
- A rolagem é suave ou, com movimento reduzido, imediata. Fechar a lista não rola a página.
- As seções recolhíveis ganham essa rolagem como opção, desligada por padrão.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `disclosure`: rolagem opcional até a seção ao abrir.
- `flag-quiz-setup`: a lista de bandeiras usa essa rolagem.

## Impact

`Disclosure` (`libs/ui`), `FlagQuizSetup` (`libs/games/flag-quiz`) e seus testes.
