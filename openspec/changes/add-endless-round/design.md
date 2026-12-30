# Design

## Context

Motivação em `proposal.md`; comportamento em `specs/`. O que já existe e molda a solução:

- `createRound` sorteia a rodada inteira de uma vez, com `sample` (sem repetição), e lança se o tamanho passar do conjunto.
- `roundReducer` é puro e não conhece `rng` nem `QuizConfig`. `continue` termina a rodada quando não há próxima pergunta em `questions`.
- `totalQuestions` é `questions.length`, e alimenta a barra, a posição, a `CodeStrip` e o resultado.
- `wrongAnswers` já tira os países repetidos.
- `continue` é despachado em dois lugares de `FlagQuizGame`: no atalho Enter e no `FeedbackPanel`.

## Goals / Non-Goals

**Goals:**

- Sorteio e fim da rodada nas funções puras, testáveis com `seededRng`.
- Nenhuma mudança no caminho das rodadas de 5, 10 e 20.

**Non-Goals:**

- Repetição espaçada ou peso maior para as bandeiras erradas.
- Limitar a memória de rodadas muito longas: cada pergunta guarda só referências a países do catálogo.

## Decisions

### 1. A rodada infinita é um tamanho

Em `RoundSizeOption`, `'endless'` entra no lugar de `'all'`, com o rótulo "Infinita". `effectiveRoundSize` devolve `Infinity` para ele, e a tela de configuração usa isso para mostrar "Rodada infinita".

Alternativa: um campo `mode` separado. Descartada: o tamanho não teria sentido no modo infinito, e a tela teria de esconder ou desativar um controle por causa do outro. Alternativa: outro jogo na página inicial. Descartada: repetiria toda a configuração.

### 2. Perguntas em blocos

`createEndlessBlock(pool, rng, { types, previous })`, em `round.ts`, devolve um bloco com uma pergunta de cada tipo marcado, em ordem aleatória. Assim, a diferença entre as quantidades de dois tipos continua sendo no máximo uma, em qualquer momento da rodada.

Cada país é sorteado do conjunto menos os das últimas perguntas, contando `previous` e as que já estão no bloco. A distância é `min(10, floor(conjunto / 2))`: com 4 bandeiras, são 2, e ainda sobram 2 candidatas, então a ordem não vira um ciclo fixo. Os distratores usam `withDistractors`, sem mudança.

Alternativa: embaralhar o conjunto e repetir ao esgotá-lo. Descartada: com o catálogo inteiro, nenhuma bandeira voltaria antes de 241 perguntas, e o pedido é que elas possam repetir. Alternativa: sorteio sem restrição. Descartada: a mesma bandeira poderia sair duas vezes seguidas, já com a resposta conhecida.

### 3. O reducer recebe as perguntas prontas

- `continue` ganha `more?: Question[]`, que entra no fim de `questions`. Sem próxima pergunta e sem `more`, a rodada termina, como hoje.
- Ação nova `finish`: com pelo menos uma resposta, passa para `finished` com `questions` cortado em `answers.length`; em `loading`, `finished` ou sem respostas, devolve o mesmo estado. Com o corte, `totalQuestions` já dá o total de respondidas, e o resultado não muda.

`FlagQuizGame` concentra os dois `continue` numa função `advance`, que sorteia um bloco quando o tamanho é `'endless'` e a pergunta atual é a última. O primeiro bloco vem do `deal`. A configuração não muda durante a rodada, então `config.size` basta para saber se ela é infinita, e o estado não ganha outro campo.

Se `advance` for chamada duas vezes antes de renderizar, a segunda ação chega em `answering` e é ignorada: sobra um bloco descartado, sem efeito na tela.

Alternativa: sortear no reducer. Descartada: `rng` tem estado, e o React pode executar o reducer mais de uma vez. Alternativa: gerar centenas de perguntas no início. Descartada: a rodada teria um fim escondido.

### 4. Cabeçalho da rodada infinita

No lugar da `ProgressBar` e da posição, da esquerda para a direita: "×", placar e "Encerrar". O placar tem "Pergunta 12" e "9 acertos", em duas linhas no celular e em uma a partir de `md`. A `CodeStrip` mostra "Pergunta 12", sem total.

O `Button` atual tem 52 px de altura, e o "×", 44. Um cabeçalho mais alto tiraria espaço das opções em 320 × 568, por isso `Button` ganha `size="compact"` (44 px de altura e menos margem lateral). "Encerrar" usa essa variante, `secondary`, e `aria-disabled` antes da primeira resposta, como "Começar".

O placar não é região viva: o `FeedbackPanel` já anuncia o resultado de cada resposta.

### 5. "Encerrar" sem confirmação, "×" como está

"Encerrar" não descarta respostas: leva ao resultado. Confirmar seria um passo a mais. O "×" continua com a mesma janela, que avisa que o progresso será perdido.

Alternativa: fazer o "×" levar ao resultado. Descartada: o mesmo botão teria dois comportamentos conforme o tamanho da rodada.

### 6. Gravação continua na versão 3, e `'all'` vira `'endless'`

O formato não muda, só os valores de `size`. `parseStoredConfig` lê `'all'`, em qualquer versão, como `'endless'`; o valor novo só é gravado no próximo "Começar", como nas outras conversões.

Alternativa: deixar `'all'` cair no padrão, 10. Descartada: quem escolheu "Todas" queria a rodada mais longa, e "Infinita" é o que ocupa esse lugar.

## Risks / Trade-offs

- [Toque acidental em "Encerrar" termina uma rodada longa] → O botão fica no cabeçalho, longe das opções e de "Continuar", e o resultado é preservado. Se incomodar no uso, acrescentar uma confirmação.
- [Sem "Todas", não há como passar por um conjunto grande vendo cada bandeira uma única vez] → É o pedido. Para conjuntos de até 20 bandeiras, o tamanho 20 ainda faz isso.
- ["Infinita" é mais larga que "Todas", e o controle pode quebrar em duas linhas] → O `SegmentedControl` já quebra linha; conferir que a configuração ainda cabe em 1000 × 1000 sem rolar (`layout.spec.ts`) e em 320 px.
- [O cabeçalho estreito em 320 px, com números de 3 dígitos] → Conferir com uma story e o teste de `horizontalOverflow`.
- [Muitos erros deixam o resultado comprido] → A lista não repete países, e uma rodada "Todas" já chegava ao mesmo tamanho.
- [Resultado de uma pergunta só: "1 de 1 acertos"] → Aceito: o texto de `ResultSummary` é o mesmo para todos os tamanhos.

## Migration Plan

Não há passo de implantação. Se a versão anterior do site voltar ao ar, ela não reconhece `'endless'`, usa 10 perguntas e mantém o resto da configuração.
