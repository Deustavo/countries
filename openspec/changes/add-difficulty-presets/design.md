# Design

## Context

Motivação em `proposal.md`; comportamento em `specs/`. O que já existe e molda a solução:

- `QuizConfig` descreve o conjunto por filtros (`regions`, `sovereignOnly`) menos `excluded`, uma lista de códigos.
- `FlagQuizSetup` é controlada (`config` + `onChange`); `FlagQuizGame` guarda a configuração e só a grava em "Começar".
- A gravação está na versão 3 e lê as anteriores campo a campo.
- A página inicial é estática e não lê o `localStorage`, exceto pelo tema.
- Um teste e2e exige que a configuração caiba em 1000 × 1000 sem rolar.

## Goals / Non-Goals

**Goals:**

- Regras dos níveis em funções puras, sem mudar o sorteio nem o estado da rodada.
- Uma mudança futura nas listas vale para quem já escolheu um nível.

**Non-Goals:**

- Pôr a popularidade no catálogo (`libs/countries`): é uma escolha deste jogo. Se outro jogo precisar, ela muda de lugar.

## Decisions

### 1. A dificuldade é guardada, e não deduzida

`QuizSettings = { difficulty: 'easy' | 'medium' | 'hard' | 'custom'; custom: QuizConfig | null }`. A configuração em uso é derivada por `activeConfig(settings, catalog)`: a do nível ou `custom`.

- `selectDifficulty` troca só `difficulty`. Ao escolher "Customizado" sem ajustes anteriores, `custom` recebe a configuração em uso.
- `customize` grava a configuração editada em `custom` e muda para `'custom'`, mesmo que ela volte a ser igual à de um nível.

Alternativa: comparar a configuração com a dos níveis. Descartada: "Customizado" não poderia ser escolhido, e uma lista alterada numa versão futura transformaria todos em customizados. Alternativa: um só `config` com um rótulo. Descartada: testar "Fácil" apagaria as exclusões feitas à mão.

### 2. Listas por inclusão, em camadas

`difficulty.ts` declara os códigos do fácil e os que o médio acrescenta; o difícil é o catálogo todo. `excluded` é calculado como catálogo menos incluídos, então o resto do jogo não muda, e uma entrada nova do catálogo cai só no difícil.

| Nível   | Bandeiras | Tentativas |
| ------- | --------- | ---------- |
| Fácil   | 57        | 3          |
| Médio   | 157       | 2          |
| Difícil | 241       | 1          |

Nos três: todos os tipos de pergunta, todos os continentes, 10 perguntas e sem filtro de soberania (o médio inclui Escócia e Groenlândia, por exemplo).

- **Fácil:** AR BO BR CA CL CO CU EC JM MX PE PY US UY VE · AT BE CH DE DK ES FI FR GB GR HR IE IT NL NO PL PT RU SE UA · AE CN IL IN JP KR SA TH TR VN · AO CM EG GH KE MA MZ NG SN ZA · AU NZ
- **Médio, a mais:** BB BS BZ CR DO GL GT GY HN HT NI PA PR SR SV TT · AL BA BG BY CY CZ EE GB-ENG GB-SCT GB-WLS HU IS LT LU LV MC MD ME MK MT RO RS SI SK VA · AF AM AZ BD GE HK ID IQ IR JO KH KP KW KZ LA LB LK MM MN MV MY NP PH PK PS QA SG SY TW UZ · BW CD CG CI CV DZ ET GA GN LR LY MG ML MU NA RW SC SD SO TG TN TZ UG ZM ZW · FJ PG TO WS

É uma curadoria para o público brasileiro (América do Sul inteira, exceto Guiana e Suriname, já no fácil), não uma medida objetiva.

### 3. Gravação na versão 4

`{ "version": 4, "difficulty": "easy", "custom": null }`, na mesma chave. `custom` usa a validação campo a campo que já existe, com os mesmos padrões por campo. Versões 1 a 3 são lidas como `custom`. Sem nada guardado, JSON corrompido ou versão desconhecida: fácil. `difficulty` inválida: `custom`, se houver ajustes, ou fácil.

O nível é gravado sem a lista de bandeiras: é o que faz as listas futuras valerem. Continua gravando só em "Começar"; escolher um nível e sair pelo "×" não muda nada, como já é com as outras opções.

### 4. Página inicial lê no cliente

Um componente cliente lê a dificuldade com `useSyncExternalStore`. O servidor não a conhece: o HTML inicial reserva a linha, sem texto, e ela aparece ao hidratar. Assim, quem joga no difícil não vê "Fácil" piscar.

Ela relê o valor em `storage` (outra aba) e `pageshow` (volta pelo navegador com a página em memória). O texto visível é só o nível; leitores de tela ouvem "Dificuldade: Fácil" como descrição do link "Jogar Bandeiras", cujo nome não muda.

O texto fica dentro do botão, com fonte menor. Para isso, `Button` ganha o formato `stacked` e a `ButtonCaption`, com a mesma altura do botão comum, para continuar alinhado à engrenagem. A largura mínima comporta "Customizado", e nada muda de lugar quando o texto chega.

O registro de jogos ganha `showsDifficulty`, para o cartão não depender do `slug`.

### 5. Contagem por continente desconta as exclusões

No fácil, "Oceania (26)" com só 2 bandeiras no conjunto enganaria. `regionCounts` passa a descontar `excluded`, o que também segue o texto atual da spec ("quantas bandeiras ele traz para o conjunto").

## Risks / Trade-offs

- [A seção nova tira a configuração do limite de 1000 × 1000] → O e2e de layout acusa; se preciso, reduzir o espaço entre as seções, sem mexer nas áreas de toque.
- [Partir de um nível e editar substitui os ajustes customizados anteriores] → Aceito: vale a edição mais recente, e nada é gravado antes de "Começar".
- [No fácil, marcar só a Oceania deixa 2 bandeiras] → O bloqueio de 4 bandeiras já explica o motivo, e a contagem do continente mostra 2.
- [A página inicial passa a carregar código da lib do jogo] → Aconteceu no primeiro build. Ela importa de `@countries/flag-quiz/difficulty`, uma entrada sem as telas, e a busca por nome saiu de `config.ts` para `search.ts`, porque trazia o catálogo.

## Migration Plan

A versão 4 só é gravada ao "Começar". Se a mudança for revertida, a versão 3 do código não reconhece a 4 e usa o padrão antigo, sem erro, mas os ajustes guardados se perdem.
