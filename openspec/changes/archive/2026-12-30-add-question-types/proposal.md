# Proposal

## Why

O jogo Bandeiras só tem um tipo de pergunta: ver a bandeira e escolher o nome entre 4. Reconhecer um nome numa lista é mais fácil do que lembrar dele, e a repetição cansa. Novos tipos exercitam a memória de outras formas e deixam a rodada mais variada.

## What Changes

- **Escrever o nome**: aparece a bandeira, e o jogador digita o nome do país. A correção ignora maiúsculas, acentos e pontuação, e aceita outros nomes comuns ("Holanda", "EUA"). Erro de digitação conta como erro. Quem não souber pode acionar "Não sei".
- **Escolher a bandeira**: aparece o nome de um país, e o jogador escolhe a bandeira certa entre 4.
- **Ligar os pares**: aparecem 4 bandeiras numa coluna e 4 nomes na outra. O jogador clica numa bandeira e num nome para ligá-los. Um par errado treme e se desfaz, e ele tenta de novo até completar os 4. A pergunta só conta como acerto se não houver nenhum erro.
- **Rodada misturada**: cada rodada distribui por igual os tipos marcados, em ordem aleatória. A pergunta atual continua existindo com o nome "Escolher o país".
- **Configuração**: um grupo novo, "Tipos de pergunta", com todos marcados por padrão. Quem já tem uma configuração guardada mantém as escolhas e passa a ter todos os tipos marcados.
- **Resultado**: a revisão mostra cada país errado uma vez só, incluindo os confundidos ao ligar pares.
- **Catálogo**: cada país pode ter outros nomes aceitos.

Fora do escopo: tolerância a erros de digitação, sugestões enquanto o jogador digita, arrastar para ligar, linhas desenhadas entre os pares, pontos por par e evitar bandeiras parecidas na mesma pergunta (o catálogo as trata como parte do desafio).

## Capabilities

### New Capabilities

Nenhuma. Os tipos novos ampliam o jogo que já existe.

### Modified Capabilities

- `flag-quiz`: três tipos novos de pergunta, distribuição dos tipos na rodada, feedback, carimbo, teclado e resultado de cada tipo.
- `flag-quiz-setup`: escolha dos tipos de pergunta, mínimo de um tipo e gravação dessa escolha.
- `flag-catalog`: outros nomes aceitos para cada entrada.
- `visual-identity`: posição do conteúdo de cada tipo na página dupla e na página única.

## Impact

- **Depende de `redesign-passport`**, que está ativa e altera requisitos que esta mudança também altera. Ela precisa ser concluída e arquivada antes.
- `libs/countries` e `tools/scripts`: campo `aliases` no catálogo gerado.
- `libs/ui`: três componentes novos (`TextField`, `ImageOptionButton`, `MatchTile`), com testes e stories, e um ajuste em `FeedbackPanel`.
- `libs/games/flag-quiz`: sorteio, estado da rodada, configuração, gravação e telas.
- `apps/web`: descrição do jogo no cartão.
- `apps/web-e2e`: testes atuais passam a fixar o tipo de pergunta, e entram testes dos tipos novos.
- Sem dependências novas.
