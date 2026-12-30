# Design

## Context

Os nomes vão de 3 a 38 caracteres, e a coluna, de cerca de 280 a 490 px. Um tamanho fixo é pequeno demais para "Peru" ou grande demais para "Liechtenstein".

## Goals / Non-Goals

**Goals:** destacar o nome sem cortar palavras nem mover a tela ao responder. **Non-Goals:** mudar os outros tipos de pergunta.

## Decisions

1. **Tamanho pela largura da coluna** (`cqi`) e pelo número de caracteres, com um máximo por tela. Só CSS: medir o texto com JavaScript causaria um salto ao carregar.
2. **Até 14 caracteres, uma linha;** acima disso, o nome quebra entre as palavras, com um máximo menor para não empurrar as bandeiras.
3. **Carimbo abaixo do nome no celular**, em lugar reservado: o nome ganha a largura toda, e a altura quase não muda.

## Risks / Trade-offs

- O tamanho do nome varia de uma pergunta para outra → cada nome usa o maior tamanho que cabe.
