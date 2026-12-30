# Design

## Context

O nome do site estava repetido no título de cada página, e o ícone era o padrão do Nx.

## Goals / Non-Goals

**Goals:** trocar o nome que o usuário vê e o ícone. **Non-Goals:** renomear os aliases `@countries/*`, os projetos Nx ou as chaves `countries:*` do `localStorage`, o que apagaria as preferências salvas.

## Decisions

1. **Nome em um só lugar nos metadados:** o `layout.tsx` usa `title.template`, e cada página declara só o próprio título.
2. **Ícone em `src/app`:** o Next cria as tags sozinho. O SVG é a fonte; o `.ico` e o PNG atendem navegadores antigos e o iOS.
3. **Desenho:** um personagem redondo dourado, sobre o azul-marinho da capa, mordendo uma bandeira. São poucas formas, para continuar legível em 16 px.

## Risks / Trade-offs

- O `.ico` e o PNG não são gerados por comando → o `AGENTS.md` do app avisa para refazê-los quando o SVG mudar.
