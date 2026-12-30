# Design

## Context

O campo mantinha o nome errado, marcado em vermelho, até o usuário mudar o texto.

## Goals / Non-Goals

**Goals:** permitir escrever outro nome logo após errar. **Non-Goals:** mudar a contagem de tentativas ou o aviso.

## Decisions

1. **Derivar o valor exibido** do estado de erro, em vez de apagar o texto ao enviar: só depois da avaliação se sabe se a pergunta continua aberta.
2. **Manter o nome na última tentativa**, para comparar com a resposta correta.

## Risks / Trade-offs

- Um erro de digitação obriga a reescrever o nome inteiro → os nomes são curtos, e o ganho vale para os demais erros.
