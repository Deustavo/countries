# Design

## Context

O site só tem uma janela, `ConfirmDialog`, que pede uma decisão. Falta uma que explique algo em etapas.

## Goals / Non-Goals

**Goals:** explicar cada tipo de pergunta sem sair da configuração. **Non-Goals:** abrir a ajuda sozinha na primeira visita; explicar as outras opções; mudar a configuração pela janela.

## Decisions

1. **`StepsDialog` genérico em `libs/ui`**, com `<dialog>` modal nativo, como o `ConfirmDialog`. Ele recebe as etapas prontas; os textos e exemplos ficam no jogo.
2. **Uma etapa por tipo, sempre os quatro**, na ordem da configuração, marcados ou não: a ajuda serve justamente para decidir o que marcar.
3. **Altura reservada pela maior etapa**, para os botões não mudarem de lugar ao avançar.
4. **"Voltar" fica indisponível na primeira etapa**, em vez de sumir, para não perder o foco de quem volta pelo teclado.
5. **O grupo passa de `<fieldset>` a `role="group"`:** o botão dentro de `<legend>` entraria no nome do grupo.

## Risks / Trade-offs

- Um tipo novo sem explicação deixaria a ajuda incompleta → os textos são um `Record<QuestionType, …>`, e a falta de um não compila.
