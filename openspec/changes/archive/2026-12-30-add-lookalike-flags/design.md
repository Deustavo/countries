# Design

## Context

Motivação em `proposal.md`. Hoje `withDistractors` (`round.ts`) sorteia até 2 distratores da mesma região e completa com o conjunto, sem olhar a semelhança. Escolher o país, escolher a bandeira e ligar os pares usam essa função; "Escrever o nome" não tem opções.

As 241 bandeiras foram comparadas em 60×40 px, pela diferença média de cor. A medida ajuda a achar candidatas, mas não serve de regra: põe Bolívia e Gana mais perto que Países Baixos e Luxemburgo.

## Goals / Non-Goals

**Goals:** regra pura e testável, sem dado novo no estado da rodada nem na configuração guardada.

**Non-Goals:** calcular a semelhança em tempo de execução ou na geração do catálogo.

## Decisions

**Lista à mão em `flag-quiz/src/lib/lookalikes.ts`.** Cada grupo é `{ kind: 'near-identical' | 'detail', codes }`. O que confunde é julgamento do jogo, como as listas de `difficulty.ts`, e não dado do catálogo gerado. Se outro jogo precisar, a lista vai para `libs/countries`. Lista inicial:

| Grau | Grupos |
| --- | --- |
| quase idênticas | RO TD · ID MC · NL LU |
| com detalhe | ID MC SG · NL LU PY · EG IQ YE · AU NZ CK · HN SV NI · SI SK RU · CO EC VE · SN ML GN · IE CI · IT MX · JO PS EH · QA BH · AI FK GS KY MS PN SH TC VG |

O último são os territórios com o pavilhão britânico azul, que só mudam no brasão. Dois países são parecidos se dividem um grupo; a relação não passa de um grupo para outro.

**Separação par a par, com retorno.** `withDistractors` acrescenta um distrator por vez e pula os parecidos com qualquer já escolhido, não só com a resposta: em "Escolher a bandeira" e nos pares, duas incorretas parecidas também confundem. A ordem continua a mesma (até 2 da região, depois o conjunto). Se faltarem candidatos, completa com os pulados: 4 bandeiras são sempre suficientes para jogar (`MIN_POOL_SIZE`).

**Difícil por opção do sorteio.** `createRound` e `createEndlessBlock` recebem `separate: 'all' | 'near-identical'` (padrão `'all'`). `FlagQuizGame` passa `'near-identical'` só com `difficulty === 'hard'`. Não entra em `QuizConfig`: seria mais uma opção na tela e outra versão da gravação.

**Sigla derivada da pergunta.** Uma função pura, `continentHint(country, question, catalog)`, devolve a região ou nada, e as telas só a exibem. Com as parecidas separadas, a sigla só é necessária em "Escrever o nome" e nos casos em que a mistura acontece. Mostrá-la sempre que existe uma parecida daria uma dica à toa nas perguntas de escolher. Em "Escrever o nome", a comparação é com o catálogo inteiro, e não com o conjunto: o jogador não sabe de cor quais bandeiras estão na rodada.

**Visual em `libs/ui`.** Um componente interno `ImageTag` (texto curto e dica), usado por `FlagImage`, `ImageOptionButton` e `MatchTile` por uma prop `imageTag`. Tem fundo opaco próprio, com o que o contraste não depende da bandeira. O continente por extenso entra no `alt`/`label` que o jogo já monta. Desenhar a sigla no SVG foi descartado: os arquivos são gerados e usados em outros lugares.

**Dica da sigla no próprio `ImageTag`.** `imageTag` é `{ text, tooltip }`. Nas opções e nos pares, a sigla está dentro de um `<button>`, que não pode conter outro: ela é um `<span>` que, no toque, mostra a dica e interrompe o clique, para não responder. Com o mouse, a dica já apareceu ao passar, e o clique continua valendo como resposta. Em `FlagImage` não há botão em volta, e a sigla é um `<button>` próprio. No teclado, a dica aparece por CSS com o foco no botão, próprio ou em volta. Ela abre para cima e para a esquerda, para caber em 320 px.

**Carimbo por cima.** Em "Escrever o nome", o carimbo da resposta ocupa o mesmo canto e pode cobrir a sigla. Depois da resposta ela já não é necessária.

## Risks / Trade-offs

- [A sigla cobre um detalhe da bandeira] → fica no canto, pequena; conferir as da lista, em especial as de brasão à direita (AI, SH, TC…).
- [A sigla facilita "Escrever o nome"] → aceito: aparece só nas bandeiras dos grupos com mais de um continente.
- [A lista fica incompleta] → acrescentar um grupo é uma linha, e um teste confere os códigos com o catálogo.
- [`explain-question-types` está ativa e trata da mesma janela de ajuda] → o código dela já está no repositório; aqui só muda um texto. Arquivar aquela antes.
