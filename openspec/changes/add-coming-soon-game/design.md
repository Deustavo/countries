# Design

## Context

Cada item de `games.ts` vira um cartão com link para a rota do jogo. "Países no mapa" ainda não tem rota.

## Goals / Non-Goals

**Goals:** anunciar um jogo sem link quebrado. **Non-Goals:** criar o jogo do mapa.

## Decisions

1. **`comingSoon: true` no registro**, em união de tipos com os jogos disponíveis. `gameHref` só aceita jogos disponíveis, então o TypeScript impede um link para uma rota que não existe.
2. **"Em breve" é texto, não um botão desativado.** Não há ação a oferecer, e o teclado não para num controle inútil.
3. **Cartão discreto por cor e moldura tracejada, não por opacidade**, para manter o contraste de 4.5:1 nos dois temas.

## Risks / Trade-offs

- A ilustração dos jogos anunciados é sempre o `MapIcon`. Um segundo jogo anunciado vai exigir um ícone por item.
