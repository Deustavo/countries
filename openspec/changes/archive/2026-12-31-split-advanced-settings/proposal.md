# Proposal

## Why

A configuração mostra todas as opções com o mesmo peso. Quem só quer escolher a dificuldade e o tamanho da rodada precisa passar por filtros que quase nunca muda.

## What Changes

- **Básicas, sempre visíveis:** dificuldade, a opção própria do jogo ("Tipos de pergunta" ou "Mostrar na pergunta") e tamanho da rodada.
- **"Configurações avançadas", numa seção recolhível:** continentes, "Só países soberanos", tentativas e a lista de bandeiras ou países. Ela começa fechada, menos quando o que está salvo não tem bandeiras ou países suficientes para jogar.

Vale para os dois jogos. Não mudam: as opções, os valores padrão, os níveis e o que fica guardado no navegador.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz-setup`: separação entre básicas e avançadas.
- `map-globe-setup`: a mesma separação e a nova ordem dos controles.

## Impact

- `libs/games/game-kit`: `RoundSetup`, testes e stories.
- `libs/games/flag-quiz` e `libs/games/map-globe`: testes e stories da configuração.
- `apps/web-e2e`: os testes que usam opções avançadas passam a abrir a seção.
- Documentação: `libs/games/game-kit/AGENTS.md` e `libs/games/flag-quiz/AGENTS.md`.
