# Design

## Context

Quem rola é a página, e não uma área interna. O rodapé da configuração é `sticky`, e a altura dele varia com a largura da tela.

## Goals / Non-Goals

**Goals:** mostrar que há mais itens e em que direção. **Non-Goals:** rolar ao clicar no aviso ou mudar a rolagem da página.

## Decisions

1. **Componente genérico `ScrollHint`**, um por borda, para servir a outras telas.
2. **Comparar a posição do aviso com a do primeiro ou último item**, em vez de usar a altura da página: não depende da altura do rodapé, e uma sobra só de margem não conta como conteúdo.
3. **Decorativo, sem capturar cliques.** Um botão acrescentaria paradas de Tab sem utilidade, já que o foco pelo teclado rola a página.
4. **Margens de rolagem maiores nos itens**, para o aviso não cobrir o controle com foco nem o título da lista ao abrir.

## Risks / Trade-offs

- O esmaecido cobre 48 px do conteúdo → só aparece quando há mais para rolar naquela direção.
