# Design

## Context

O `Disclosure` anima a altura do conteúdo por 250 ms. No começo da abertura, a página ainda não tem altura para levar o título ao topo.

## Goals / Non-Goals

**Goals:** deixar a lista em evidência ao abrir. **Non-Goals:** mover o foco ou rolar ao fechar.

## Decisions

1. **Opção `scrollOnOpen` no `Disclosure`**, e não código na tela do jogo: só o componente sabe quando a animação termina.
2. **Rolar depois da animação**, pelas promessas de `getAnimations()`, como o `GameSheet` já faz. Rolar antes pararia no fim da página ainda curta.
3. **Não rolar se o foco já entrou no conteúdo**, para não afastar o controle em uso.

## Risks / Trade-offs

- A rolagem começa 250 ms depois do clique → é curto, e a abertura já dá resposta imediata.
