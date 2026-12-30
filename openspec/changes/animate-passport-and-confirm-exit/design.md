# Design

## Context

`FlagQuizGame` tem as fases `loading`, `setup` e `playing`, e cada uma montava o seu `GameSheet`. A saída era um link comum, que carrega a página inicial.

## Goals / Non-Goals

**Goals:** folha que sobe e desce; próxima etapa só depois da descida; confirmação ao abandonar a rodada.

**Non-Goals:** interceptar o "voltar" do navegador ou o fechamento da aba; animar a página inicial.

## Decisions

1. **Transição CSS de `translate`, com `@starting-style`.** A subida começa na primeira pintura, já no HTML do servidor. Uma transição interrompida se inverte de onde está, o que `@keyframes` não faz. Parada, a folha fica sem `translate`, que prenderia a ela o painel de feedback `fixed` do celular. Navegadores sem `@starting-style` só perdem a subida.
2. **Uma folha só, em `FlagQuizGame`, com `key`.** Do esqueleto à tela pronta a folha é a mesma, e a subida não recomeça. Ela é remontada, e sobe, quando uma tela é aberta. Da última pergunta ao resultado também é a mesma: a rodada ainda está aberta. "Jogar novamente" e "Mudar configuração" a fecham.
3. **Fim da descida por `getAnimations()`.** Espera as animações da folha; sem nenhuma (movimento reduzido, jsdom), segue na hora. Não há tempo fixo repetido no JavaScript nem evento que possa não chegar.
4. **Navegação injetável.** `navigate` tem como padrão `window.location.assign`, o mesmo carregamento de página do link anterior. Os links mantêm o `href`, e Ctrl+clique continua abrindo outra aba.
5. **`pageshow`.** O navegador pode restaurar a página como ela ficou, com a folha embaixo; nesse caso, ela sobe de novo.
6. **`ConfirmDialog` sobre `<dialog>` nativo.** Foco preso, Esc e bloqueio do resto vêm do navegador. O foco começa em "Continuar jogando". O "×" da rodada vira botão, porque abre uma janela.
7. **Confirmar sempre durante a rodada**, mesmo sem nenhuma resposta: a regra é mais previsível.

## Risks / Trade-offs

- [Cada troca de tela demora cerca de 0,8 s a mais] → descida de 0,3 s e subida de 0,5 s; a tela responde já durante a subida.
- [Testes que medem posições durante a subida] → `sheetOpened(page)` nos e2e.
