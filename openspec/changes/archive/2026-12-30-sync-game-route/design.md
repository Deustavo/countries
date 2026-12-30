# Design

## Context

As duas rotas usam o mesmo componente, que troca de tela por estado interno, com a folha descendo e subindo.

## Goals / Non-Goals

**Goals:** endereço e título iguais aos da tela aberta. **Non-Goals:** mudar a animação ou o que o botão voltar do navegador faz.

## Decisions

1. **`history.replaceState`, e não uma navegação:** a troca de tela não recarrega nada, e a rodada usa a configuração em memória, mesmo com o armazenamento bloqueado.
2. **Substituir a entrada do histórico, e não criar outra:** voltar sai do jogo, como antes. Com uma entrada nova, voltar mudaria o endereço sem mudar a tela.
3. **A lib só avisa (`onScreenChange`):** quem conhece as rotas é o app.

## Risks / Trade-offs

- O título das telas aparece nas páginas e em `FlagQuizScreen` → o teste e2e confere os dois.
