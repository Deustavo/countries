# Design

## Context

O cartão é quadrado; sem a descrição, sobra altura em volta da ilustração.

## Goals / Non-Goals

**Goals:** nome novo e ilustração maior, com o cartão quadrado. **Non-Goals:** mudar o endereço `/jogos/bandeiras` ou o cartão "Países no mapa", que mantém a descrição.

## Decisions

1. **Tamanho pela largura do cartão (`cqw`):** a ilustração acompanha o quadrado em qualquer tela, sem um tamanho por breakpoint.
2. **A descrição continua no registro:** ela ainda é a descrição da página do jogo nos metadados.

## Risks / Trade-offs

- As ilustrações dos dois cartões ficam com tamanhos diferentes → o jogo anunciado já é mais discreto de propósito.
