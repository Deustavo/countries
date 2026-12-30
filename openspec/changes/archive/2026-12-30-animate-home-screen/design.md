# Design

## Context

A folha do jogo sobe em 500 ms e desce em 300 ms, por transição de `translate`, e só navega depois de descer.

## Goals / Non-Goals

**Goals:** a página inicial usar o mesmo movimento. **Non-Goals:** mudar a animação das telas de jogo.

## Decisions

1. **Movimento em `libs/ui`:** `screenMotion` e `useScreenClosed` servem à folha e à página inicial, para as durações não divergirem.
2. **Entrada por elemento, saída em bloco:** na entrada, 60 ms separam um elemento do seguinte. Na saída, tudo desce junto, pela altura da página: assim ela sai inteira mesmo rolada, e a navegação não espera mais.
3. **Entrada só com CSS (`@starting-style`):** funciona no HTML do servidor, antes da hidratação.
4. **`onNavigate` do `Link`:** adia só a navegação interna; abrir em outra aba continua com o navegador, e a página seguinte continua pré-carregada.

## Risks / Trade-offs

- "Jogar" leva 300 ms a mais para trocar de página → é o mesmo tempo das outras telas.
