# Design

## Context

O conteúdo tem até 840 px de largura: cabem dois cartões de 412 px por linha.

## Goals / Non-Goals

**Goals:** cartões quadrados com os botões embaixo do texto. **Non-Goals:** mudar os textos, os botões ou o que eles fazem.

## Decisions

1. **`aspect-square` sem altura fixa:** o cartão cresce quando o conteúdo não cabe no quadrado, em vez de vazar.
2. **Duas colunas a partir de 640 px:** com uma só coluna, os quadrados ficariam maiores que a tela.
3. **Botões presos embaixo:** ficam na mesma altura em todos os cartões da linha.

## Risks / Trade-offs

- Em telas muito estreitas, o cartão fica um pouco mais alto que largo → preferível a cortar texto ou botões.
