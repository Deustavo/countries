# Proposal

## Why

As telas do jogo imitam um passaporte, mas trocam de repente: a folha aparece e some sem transição. Além disso, um toque sem querer no "×" encerra a rodada e perde o progresso.

## What Changes

- **Abrir**: ao abrir a configuração ou uma rodada, a folha de papel sobe a partir de baixo da tela.
- **Fechar**: ao sair ou trocar de tela, a folha desce por inteiro, e só então a próxima etapa acontece (outra folha sobe ou a página inicial abre).
- **Confirmar a saída**: o "×" durante a rodada abre uma janela que pergunta se o jogador quer mesmo abandonar. Na configuração e no resultado, sai direto.
- **Movimento reduzido**: as trocas são imediatas, sem animação.

## Capabilities

### New Capabilities

- `confirm-dialog`: janela que pede confirmação antes de uma ação que descarta algo.

### Modified Capabilities

- `visual-identity`: a folha das telas de jogo sobe ao abrir e desce ao fechar.
- `flag-quiz`: sair da rodada em andamento passa a pedir confirmação.
- `flag-quiz-setup`: sair e começar esperam a folha descer.

## Impact

- `libs/ui`: componente novo `ConfirmDialog`.
- `libs/games/flag-quiz`: `GameSheet` anima; `FlagQuizGame` controla o fechamento e a janela.
- `apps/web-e2e`: testes que medem posições esperam a folha terminar de subir.
- Fora do escopo: confirmar ao fechar a aba ou usar o botão "voltar" do navegador, e animar a página inicial.
- `add-question-types`, ainda ativa, mexe nos mesmos arquivos, mas não nos mesmos requisitos.
