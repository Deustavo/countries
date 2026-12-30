# Proposal

## Why

Toda rodada de Bandeiras tem um fim marcado: para treinar por mais tempo, é preciso começar outra a cada 5, 10 ou 20 perguntas. Quem quer praticar sem interrupção, ou insistir num conjunto pequeno de bandeiras, precisa de uma rodada que só termina quando ele decidir.

## What Changes

- **Rodada infinita**: em "Tamanho da rodada", a opção "Infinita" substitui "Todas". As perguntas continuam chegando até o jogador encerrar, e errar não termina a rodada.
- **BREAKING: fim de "Todas"**: deixa de existir a rodada com cada bandeira do conjunto exatamente uma vez, exceto quando o conjunto não passa do tamanho escolhido (até 20). Quem tem "Todas" guardada passa a ter "Infinita", com o resto da configuração mantido.
- **Bandeiras repetidas**: na rodada infinita, uma bandeira já perguntada pode voltar, mas não logo em seguida. Nos outros tamanhos, nada muda: cada bandeira é sorteada no máximo uma vez.
- **Encerrar**: um botão novo, só na rodada infinita, leva ao resultado das perguntas respondidas. O "×" continua abandonando a rodada, com confirmação.
- **Placar no lugar do progresso**: sem um total, a barra dá lugar ao número da pergunta e aos acertos até ali.
- **Mesma configuração**: tipos de pergunta, continentes, soberania, exclusões e tentativas valem também na rodada infinita. A escolha é lembrada, e "Jogar", na página inicial, começa direto uma rodada infinita.

Fora do escopo: vidas ou fim por erro, cronômetro, sequência de acertos, recordes, retomar uma rodada depois de sair e repetir mais as bandeiras erradas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-quiz`: rodada sem fim com repetição de bandeiras, encerramento pelo jogador, placar no lugar do progresso e resultado sobre as perguntas respondidas.
- `flag-quiz-setup`: "Infinita" no lugar de "Todas" no tamanho da rodada, com o resumo no rodapé, a gravação da escolha e a conversão de quem tinha "Todas".

## Impact

- `libs/games/flag-quiz`: sorteio, estado da rodada, configuração, telas e `AGENTS.md`. A versão da gravação não muda.
- `libs/ui`: `Button` ganha um tamanho compacto, para o cabeçalho da pergunta.
- `apps/web-e2e`: testes da rodada infinita, e troca de "Todas" nos que a usam.
- Sem dependências novas.
- Depende de `accept-english-names-and-attempts`, que mexe nos mesmos arquivos e ainda está em andamento: concluir aquela mudança antes de aplicar esta.
