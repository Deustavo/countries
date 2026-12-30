# Proposal

## Why

Hoje o jogo Bandeiras sempre sorteia 10 bandeiras do catálogo inteiro (241 entradas). Quem quer estudar um continente, treinar só países soberanos ou tirar bandeiras que já domina não tem como. Uma tela de configuração antes da rodada permite montar treinos focados, sem mudar o jeito de jogar.

## What Changes

- Ao acionar "Jogar", o usuário vê primeiro uma **tela de configuração** da rodada, e só começa a jogar ao acionar "Começar".
- Na configuração, o usuário define o **conjunto de bandeiras**:
  - **continentes** (África, Américas, Ásia, Europa, Oceania, Antártida), vários ao mesmo tempo; por padrão, todos;
  - **"Só países soberanos"**, para deixar de fora os territórios; por padrão, desligado;
  - **exclusão individual**: uma lista das bandeiras do conjunto, com busca por nome, em que cada bandeira pode ser desmarcada (e há ações para incluir ou excluir todas as da lista visível).
- O usuário escolhe o **tamanho da rodada**: 5, 10 (padrão), 20 ou "Todas" as bandeiras do conjunto. Se o conjunto for menor que o tamanho escolhido, a rodada usa todas as bandeiras do conjunto.
- **Respostas e opções erradas vêm só do conjunto escolhido**: uma bandeira excluída nunca aparece, nem como distrator. Por isso, o conjunto precisa ter **pelo menos 4 bandeiras**; com menos, "Começar" fica bloqueado e uma mensagem explica o motivo.
- A configuração usada para começar a rodada é **lembrada no navegador** (`localStorage`) e volta preenchida na próxima visita. Dados guardados inválidos ou de bandeiras que não existem mais são ignorados.
- A tela de resultado mostra "N de M acertos" (M = tamanho da rodada) e ganha a ação **"Mudar configuração"**; "Jogar novamente" sorteia uma nova rodada com a mesma configuração.
- A descrição do cartão "Bandeiras" na página inicial deixa de prometer "rodadas de 10 perguntas".
- Novos componentes genéricos em `libs/ui` para a tela de configuração (chip de seleção, controle segmentado, interruptor, campo de busca e bloco selecionável com imagem), com stories e testes.

## Capabilities

### New Capabilities
- `flag-quiz-setup`: tela de configuração da rodada de Bandeiras — filtros por continente e soberania, exclusão individual, tamanho da rodada, validação do mínimo de 4 bandeiras e memória da última configuração.

### Modified Capabilities
- `flag-quiz`: a rodada deixa de ter sempre 10 perguntas do catálogo completo; passa a usar o conjunto e o tamanho configurados, com distratores só do conjunto. Progresso e resultado passam a refletir o tamanho da rodada, e o resultado ganha "Mudar configuração".
- `games-hub`: "Jogar" no cartão "Bandeiras" leva à tela de configuração, não direto a uma rodada.

> Os specs atuais de `flag-quiz` e `games-hub` ainda estão no delta da mudança `add-flag-quiz-game`, que está completa mas não arquivada. Ela deve ser arquivada antes desta, para que `openspec/specs/` tenha os requisitos que esta mudança modifica.

## Impact

- `libs/games/flag-quiz`: nova lógica pura de configuração (filtro do conjunto, tamanho efetivo, leitura/validação do que vem do `localStorage`), nova tela `FlagQuizSetup`, `FlagQuizGame` passa a ter a fase de configuração; `QuizCountry` passa a incluir `sovereign`. Testes, stories e `AGENTS.md` atualizados.
- `libs/ui`: 5 componentes novos (com stories para cada variação, testes e exports).
- `apps/web`: a página `/jogos/bandeiras` passa `sovereign` no catálogo; descrição em `games.ts`; `AGENTS.md`.
- `apps/web-e2e`: testes existentes passam pela configuração; novos testes para filtro, exclusão, tamanho, bloqueio com menos de 4 e memória da configuração.
- Sem dependências novas, sem backend. A rota continua `/jogos/bandeiras`.
