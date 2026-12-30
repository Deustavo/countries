# Design

## Context

Hoje `createRound` devolve `Question = { answer, options }`, `roundReducer` avalia uma única ação `select`, e `FlagQuizGame.tsx` desenha a pergunta direto, com título, bandeira, opções e atalhos num só componente. Os três pontos supõem um só tipo de pergunta.

Restrições que moldam a solução:

- `redesign-passport` está ativa e muda as mesmas telas. Dois requisitos alterados aqui, "Carimbo de visto" e "Página dupla e página única", só existem nela, e os blocos `MODIFIED` partem do texto **dela**. Até ela ser arquivada, `openspec validate` avisa que o arquivamento desta seria recusado.
- `libs/ui` não conhece países, e a lógica do jogo fica em funções puras com `rng` injetável.
- Nada pode se mover ao responder (altura do feedback reservada).
- O catálogo é gerado: `countries.json` só muda pelo script.

## Goals / Non-Goals

**Goals:**

- Acrescentar um tipo de pergunta no futuro sem mexer nos outros.
- Manter a máquina de estados `answering` → `feedback` → `finished` igual para todos.

**Non-Goals:**

- Um motor de perguntas genérico para outros jogos. Só há um jogo, então a abstração fica em `flag-quiz`.

## Decisions

### 1. `Question` vira união discriminada por `type`

```ts
type QuestionType = 'flag-to-name' | 'name-to-flag' | 'type-name' | 'match-pairs';

type Question =
  | { type: 'flag-to-name' | 'name-to-flag'; answer: QuizCountry; options: QuizCountry[] }
  | { type: 'type-name'; answer: QuizCountry }
  | { type: 'match-pairs'; answer: QuizCountry; flags: QuizCountry[]; names: QuizCountry[] };
```

`QUESTION_TYPES` dá a ordem fixa de exibição na configuração: `flag-to-name`, `name-to-flag`, `type-name`, `match-pairs`.

Todo tipo tem `answer`, o país sorteado. Em `match-pairs`, os outros 3 saem do mesmo sorteio de distratores (até 2 da mesma região), e `flags` e `names` são dois embaralhamentos independentes dos mesmos 4. Assim, tamanho da rodada, "Todas" e países sem repetição continuam valendo sem conta nova, e o mínimo continua 4.

*Alternativa:* cada pergunta de pares consumir 4 países da rodada. Rejeitada: "Todas" teria um número de perguntas dependente do sorteio, e a configuração não poderia mais informar "Rodada de N perguntas" antes de começar.

### 2. Distribuição dos tipos por blocos

`createRound(catalog, rng, { size, types })` monta a sequência concatenando blocos com todos os tipos marcados, cada bloco embaralhado, e corta no tamanho. A diferença entre dois tipos nunca passa de 1, e com 5 perguntas os quatro já aparecem.

*Alternativa:* sortear o tipo de cada pergunta. Rejeitada: uma rodada de 5 poderia sair com um só tipo.

### 3. Estado: um `response` por tipo, com progresso só nos pares

`AnswerRecord` passa a `{ question, correct, response, review }`:

- `response`: `{ selectedCode }`, `{ text }` (texto vazio para "Não sei") ou `{ mistakes: number }`.
- `review: QuizCountry[]`: países que vão para a revisão. Nos tipos com um país, é `[answer]` no erro. Nos pares, são a bandeira e o nome de cada tentativa errada.

`wrongAnswers` junta os `review` e remove códigos repetidos, na ordem em que apareceram. Sem isso, `ResultSummary` receberia ids duplicados.

Ações: `select` (os dois tipos de escolha), `submit-text`, `give-up` e `pick` (`{ side: 'flag' | 'name', code }`). Ação que não combina com o tipo da pergunta devolve o mesmo estado, como já acontece hoje. O estado `answering` ganha `pairs`, reiniciado a cada pergunta:

```ts
type PairsProgress = {
  selected?: { side: 'flag' | 'name'; code: string };
  matched: string[];                               // na ordem em que foram ligados
  attempts: { flagCode: string; nameCode: string }[]; // só as erradas
  showLastError: boolean;
};
```

O quarto par certo leva a `feedback`. O vermelho do par errado fica até o próximo `pick`, em vez de sumir por tempo: não há timer no reducer, os testes continuam determinísticos, e quem usa movimento reduzido tem tempo de ver o erro. `pairs` também continua no `feedback`, para as colunas seguirem desenhadas.

### 4. Correção do texto em `answer-text.ts`

`normalizeName` decompõe em NFD, tira diacríticos, passa para minúsculas, troca tudo que não é letra ou número por espaço e junta espaços. `isAcceptedName(country, text)` compara com o nome e os `aliases`. `matchesSearch` passa a usar a mesma normalização de acentos, sem mudar o comportamento da busca.

Bandeiras quase iguais (Chade/Romênia, Indonésia/Mônaco) não têm tratamento especial: `libs/countries/AGENTS.md` já as define como parte do desafio.

### 5. Outros nomes gerados com o catálogo

`tools/scripts/name-aliases.ts` tem `Record<código, string[]>`, no modelo de `name-overrides.ts`. O gerador grava `aliases` só em quem tem e falha se, normalizado, um deles repetir qualquer nome ou outro nome do catálogo, ou se o código não existir. `Country` ganha `aliases?: string[]`, e `QuizCountry` o inclui.

Lista inicial: Holanda; EUA, Estados Unidos da América; República Tcheca; Grã-Bretanha; Belarus; Birmânia, Myanmar; Suazilândia, Eswatini; Cingapura; Cidade do Vaticano; Macedônia; Bósnia; Emirados; Turquemenistão; Moldova; Botswana; Malawi; Zimbabwe; Kiribati; Ilhas Falkland, Falkland; RD Congo, RDC, Congo-Kinshasa; Congo-Brazzaville; Ilhas Cocos; Ilha Christmas. "Congo" sozinho não entra: serve a dois países.

*Alternativa:* guardar os nomes em `flag-quiz`. Rejeitada: são dados sobre países, úteis a outros jogos, e a checagem de conflito precisa do catálogo inteiro.

A normalização é necessária no gerador e no jogo. `flag-quiz` pode importar `countries`, então ela mora em `libs/countries/src/lib/normalize-name.ts`, exportada, e o script importa esse arquivo diretamente.

### 6. Telas: um componente por tipo

`FlagQuizGame.tsx` mantém fases, cabeçalho, foco, feedback e `CodeStrip`. O miolo vai para `src/lib/questions/`:

| Arquivo | Esquerda (desktop) | Direita (desktop) | Título |
| --- | --- | --- | --- |
| `FlagToNameQuestion.tsx` | bandeira | 4 nomes | "Qual é o país desta bandeira?" |
| `NameToFlagQuestion.tsx` | nome do país, grande | 4 bandeiras em 2×2 | "Qual é a bandeira deste país?" |
| `TypeNameQuestion.tsx` | bandeira | campo, "Verificar", "Não sei" | "Escreva o nome do país desta bandeira" |
| `MatchPairsQuestion.tsx` | 4 bandeiras | 4 nomes | "Ligue cada bandeira ao seu país" |

- Os três primeiros usam a grade atual (`QUESTION_GRID`). Em `MatchPairsQuestion`, o título ocupa a largura toda, acima das colunas, e as linhas das duas têm a mesma altura. No celular, são duas colunas estreitas; em 320 px o maior nome do catálogo precisa quebrar sem vazar.
- Em `NameToFlagQuestion`, o título tem `aria-describedby` apontando para o nome do país, para ser lido junto com o foco.
- Mensagens do feedback ficam numa função pura, `feedbackMessage(record)`: "Resposta correta: X", "Você escolheu: X", "No jogo: Países Baixos" (acerto com outro nome) e "Você errou N ligações".

### 7. Componentes novos em `libs/ui`

- **`TextField`**: rótulo visível, `status` (`idle`, `success`, `error`), `readOnly` e `ref`. `SearchField` continua separado: é `type="search"` e não tem estado de validação. O jogo o usa com `autoComplete="off"`, `autoCorrect="off"` e `spellCheck={false}`, para o navegador não entregar nem mudar a resposta.
- **`ImageOptionButton`**: os mesmos `OptionButtonState` e textos de `OptionButton`, com imagem no lugar do rótulo e `label` só como nome acessível. O espaço do texto "certa" é reservado.
- **`MatchTile`**: botão com imagem ou texto e `state` `idle`, `selected`, `matched` ou `wrong`; `aria-pressed` na seleção. `badge` recebe a letra do par (A a D, pela ordem em que foi ligado). São letras porque os números já são os atalhos.

*Alternativa:* dar a `OptionButton` conteúdo livre e mais estados. Rejeitada: ele tem estados de resposta única, e "selecionado" e "ligado" não se aplicam a ele.

### 8. Foco e teclado

- A cada pergunta, o foco vai para o título, como hoje, exceto em `type-name`, onde vai para o campo. O rótulo do campo descreve a tarefa, então nada se perde para leitores de tela.
- O atalho global passa a despachar conforme o tipo: 1–4 nas escolhas, 1–4 e 5–8 nos pares. `isTypingTarget` já o desliga dentro do campo.
- Ao responder com Enter, o foco pula para "Continuar" com a tecla ainda pressionada, e a repetição acionaria o botão. `FeedbackPanel` passa a ignorar `keydown` de Enter com `repeat`.
- Nos pares, o item acionado mantém o foco depois de ligado (`aria-disabled`, não `disabled`). O resultado de cada tentativa vai para uma região `aria-live="polite"`.

### 9. Configuração e gravação

`QuizConfig` ganha `questionTypes: QuestionType[]`. `canStart(poolSize)` dá lugar a `startBlocker(config, poolSize): 'pool' | 'types' | undefined`, usado pela tela de configuração e pelo início direto. Bandeiras vêm antes de tipos na mensagem.

A gravação sobe para `version: 2`, como pede o `AGENTS.md` da lib. `parseStoredConfig` aceita 1 e 2; sem `questionTypes`, ou com a lista vazia ou só com valores desconhecidos, usa todos os tipos. A chave não muda.

O grupo "Tipos de pergunta" usa `ToggleChip` e vem primeiro na tela.

## Risks / Trade-offs

- [`redesign-passport` ainda não foi arquivada] → A implementação só começa depois. Se o texto dela mudar até lá, os blocos `MODIFIED` precisam ser refeitos a partir da versão final (tarefa 1.1).
- [A configuração hoje cabe em 1000×1000 sem rolar, e há um e2e para isso; o grupo novo ocupa mais espaço] → Reduzir o espaço entre os grupos. Não afrouxar o teste sem falar com o usuário.
- [Os e2e atuais supõem só múltipla escolha, e o padrão passa a misturar] → Fixar o tipo pelo `localStorage` antes de abrir a página, e testar o padrão misturado à parte.
- [O teclado virtual cobre parte da tela em "Escrever o nome"] → A bandeira fica acima do campo, e o Enter do teclado envia. Conferir num celular real ou emulado.
- [A lista de outros nomes nunca será completa] → O feedback sempre mostra o nome do jogo, e acrescentar um é uma linha em `name-aliases.ts`.
- [Perguntas com bandeiras não podem ser resolvidas sem ver a imagem] → Já é assim hoje: descrever a bandeira entregaria a resposta. Os controles continuam navegáveis e com nomes distintos.

## Migration Plan

Não há dados no servidor. A configuração guardada na versão 1 é lida e só é regravada na versão 2 ao acionar "Começar". Se a mudança for revertida, o código antigo trata a versão 2 como desconhecida e volta ao padrão.
