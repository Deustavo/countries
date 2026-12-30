# libs/games/flag-quiz — jogo de bandeiras

Tag Nx: `type:feature`. Pode importar `type:ui` (`@countries/ui`) e `type:data`
(`@countries/countries`). Não importa o app nem outros jogos.

Este jogo é o **modelo** para os próximos: siga a mesma divisão.

## Divisão: lógica pura × tela

| Arquivo                         | O que é                                                                                                                                           | Depende de React/DOM?    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `src/lib/rng.ts`                | `Rng`, `seededRng(seed)`, `shuffle`, `sample`                                                                                                     | não                      |
| `src/lib/round.ts`              | `Question` (união por `type`), `QUESTION_TYPES` e `createRound(catalog, rng, { size, types, separate })`: sorteia as perguntas                    | não                      |
| `src/lib/round.ts` (infinita)   | `createEndlessBlock(pool, rng, { types, previous, separate })`: sorteia mais perguntas para a rodada infinita                                     | não                      |
| `src/lib/lookalikes.ts`         | `LOOKALIKE_GROUPS`, `areLookalikes(a, b, scope)`: grupos de bandeiras parecidas                                                                   | não                      |
| `src/lib/continent-hint.ts`     | `continentHint(country, question, catalog)`, `continentTag`, `flagLabel`: sigla do continente e nome acessível da bandeira                        | não                      |
| `src/lib/round-state.ts`        | `roundReducer`, `shortcutAction` e seletores (`currentQuestion`, `attemptsLeft`, `correctCount`…)                                                 | não                      |
| `src/lib/answer-text.ts`        | `isAcceptedName`, `isMainName`: correção do nome escrito                                                                                          | não                      |
| `src/lib/feedback-message.ts`   | `feedbackMessage(record)`: texto do feedback de cada tipo                                                                                         | não                      |
| `src/lib/attempts-hint.ts`      | `attemptsHint(situation)`: aviso de quantas tentativas restam ao escrever                                                                         | não                      |
| `src/lib/config.ts`             | `QuizConfig`, `DEFAULT_CONFIG`, `REGIONS`, `MAX_ATTEMPTS_OPTIONS`, `selectPool`, `effectiveRoundSize`, `startBlocker`, `regionCounts`             | não                      |
| `src/lib/difficulty.ts`         | Níveis: `EASY_CODES`, `MEDIUM_EXTRA_CODES`, `QuizSettings`, `levelConfig`, `activeConfig`, `selectDifficulty`, `customize`, `separatedLookalikes` | não                      |
| `src/lib/search.ts`             | `matchesSearch`: busca por nome. Fica fora de `config.ts` para a entrada leve não trazer o catálogo                                               | não                      |
| `src/lib/config-storage.ts`     | `CONFIG_STORAGE_KEY`, `parseStoredSettings`, `loadSettings`, `loadDifficulty`, `saveSettings`                                                     | não (recebe o `storage`) |
| `src/difficulty.ts`             | Entrada `@countries/flag-quiz/difficulty`: só a dificuldade guardada, sem as telas, para a página inicial                                         | não                      |
| `src/lib/FlagQuizSetup.tsx`     | Tela de configuração da rodada (controlada: `config` + `onChange`, `difficulty` + `onDifficultyChange`)                                           | sim                      |
| `src/lib/QuestionTypesHelp.tsx` | Botão "?" da configuração e a janela que explica cada tipo de pergunta, um por etapa                                                              | sim                      |
| `src/lib/FlagQuizGame.tsx`      | Client Component: fases `setup`/`playing`, compõe `@countries/ui`                                                                                 | sim                      |
| `src/lib/EndlessHeader.tsx`     | Cabeçalho da rodada infinita: "×", placar e "Encerrar"                                                                                            | sim                      |
| `src/lib/questions/`            | Uma tela por tipo de pergunta e o que elas dividem (`layout.tsx`, `option-state.ts`)                                                              | sim                      |
| `src/lib/GameSheet.tsx`         | `GameSheet` (mesa + folha `Paper`, que sobe e desce), `ExitLink` e `ExitButton` ("×")                                                             | sim                      |

- **Toda regra do jogo fica nas funções puras** e é testada sem renderizar nada
  (`round.spec.ts`, `round-state.spec.ts`, `config.spec.ts`,
  `difficulty.spec.ts`, `config-storage.spec.ts`, `answer-text.spec.ts`, `feedback-message.spec.ts`,
  `attempts-hint.spec.ts`). O componente
  só liga estado a UI: mapeia o estado para props (`optionState()`), despacha ações e cuida de
  teclado e foco.
- **Fases do jogo** (`useState` em `FlagQuizGame`, separado do reducer):
  `loading` (servidor e primeiro render) → `setup` (`FlagQuizSetup`) ou `playing`
  (a rodada), conforme a prop `startAt`:
  - `startAt="setup"` (padrão): abre na configuração.
  - `startAt="round"`: começa direto uma rodada com a configuração guardada, ou no
    nível fácil se não houver nenhuma. Se `startBlocker` devolver um motivo, cai em `setup`, com a
    mensagem dele.

  "Começar" salva a configuração e vai para `playing`; "Mudar configuração", no
  resultado, volta para `setup` com a mesma configuração. As duas trocam de tela sem carregar outra página e chamam
  `onScreenChange`, com que o app atualiza o endereço.

- **Estado da rodada:** `loading` → `answering` → `feedback` → (`answering` |
  `finished`), igual para todos os tipos. Ações: `select` (os dois tipos de escolher),
  `submit-text`, `give-up`, `pick` (ligar os pares), `continue`, `finish` e `restart`, que recebe
  as perguntas e `maxAttempts`. Ação fora do
  estado esperado, ou que não combina com o tipo da pergunta, devolve o **mesmo** objeto de
  estado (o reducer ignora).
- **Rodada infinita:** `continue` aceita `more`, perguntas que entram no fim da rodada; sem elas,
  a rodada termina na última. Quem sorteia é `advance`, em `FlagQuizGame` (o reducer é puro e não
  conhece o `rng`): use-a em todo lugar que continua a rodada. `finish` ("Encerrar") termina com as
  perguntas cortadas nas respondidas, e é ignorada sem nenhuma resposta.
- **Visual vem de `@countries/ui`.** Se faltar um componente, crie-o lá (genérico,
  com story), não aqui.

## Tipos de pergunta

| `type`         | Nome na interface   | Componente           | Resposta (`AnswerResponse`)       |
| -------------- | ------------------- | -------------------- | --------------------------------- |
| `flag-to-name` | Escolher o país     | `FlagToNameQuestion` | `{ selectedCode }`                |
| `name-to-flag` | Escolher a bandeira | `NameToFlagQuestion` | `{ selectedCode }`                |
| `type-name`    | Escrever o nome     | `TypeNameQuestion`   | `{ text }` (vazio para "Não sei") |
| `match-pairs`  | Ligar os pares      | `MatchPairsQuestion` | `{ mistakes }`                    |

- Toda pergunta tem `answer`, o país sorteado, distinto dos das outras, exceto na rodada infinita. Em `match-pairs`, os
  outros 3 países saem das regras dos distratores: ela também conta como uma pergunta só.
- **Distribuição:** `createRound` junta blocos com todos os tipos pedidos, cada um embaralhado,
  e corta no tamanho. As quantidades de dois tipos nunca diferem em mais de uma.
- **Rodada infinita:** `createEndlessBlock` devolve um bloco, com uma pergunta de cada tipo. O país
  sorteado não volta nas `min(10, metade do conjunto)` perguntas seguintes; depois disso, pode.
- **Revisão:** cada `AnswerRecord` traz em `review` os países errados (nos pares, a bandeira e o
  nome de cada tentativa errada), e `wrongAnswers` tira os repetidos.
- **Pares:** o andamento fica em `pairs` (`PairsProgress`), zerado a cada pergunta. O vermelho do
  par errado fica até a próxima ação, sem timer (`showLastError`).
- **Tentativas:** em `type-name`, um nome errado entra em `misses` e a pergunta continua em
  `answering`; ela só termina em erro quando `misses` chega a `maxAttempts`, ou com "Não sei".
  Acertar em qualquer tentativa é acerto normal, e o `AnswerRecord` guarda só o último texto.
  Texto vazio ou já tentado, com qualquer grafia, devolve o mesmo estado: é o que impede o Enter
  mantido pressionado de gastar várias. `misses` é zerado a cada pergunta.
- **Aviso das tentativas:** é o `hint` do `TextField`, com o texto de `attemptsHint`. O campo
  esvazia, recebe o foco e fica marcado como errado até o usuário escrever (`edited`, em
  `TypeNameQuestion`). Na última tentativa, o nome errado continua no campo. Ele
  treme a cada nome errado, mas não com "Não sei" (`shakeOnError`). Por
  ser também um `role="status"`, nos testes procure o do feedback dentro da região "Resultado da
  resposta".
- **Texto:** `isAcceptedName` usa `normalizeName` e os `aliases` do catálogo, que trazem nomes em
  português e em inglês. O acerto com outro nome mostra "No jogo: X". Falta um nome comum? Acrescente-o no catálogo (veja `libs/countries/AGENTS.md`), não aqui.
- **Nomes acessíveis:** antes da resposta, as bandeiras se chamam "Bandeira 1" a "Bandeira 4";
  depois, o nome do país. Com a sigla, o continente vem junto ("Bandeira 1, da Europa").

### Bandeiras parecidas

- `LOOKALIKE_GROUPS` é uma lista feita à mão, com dois graus: `near-identical` (só mudam o tom ou a
  proporção) e `detail` (um brasão, estrelas ou a ordem das cores as diferencia). Duas bandeiras são
  parecidas se dividem um grupo; a relação não passa de um grupo para outro.
- **Separação:** `withDistractors` pula quem é parecido com qualquer país já escolhido, não só com a
  resposta. Se o conjunto não tiver outros, completa com os pulados: 4 bandeiras sempre bastam.
- `separate` diz quais grupos contam: `'all'` (padrão) ou `'near-identical'`. Vem da dificuldade, por
  `separatedLookalikes`: só o difícil mistura as de `detail`. Não faz parte de `QuizConfig`.
- **Sigla do continente:** `continentHint` devolve o continente só quando ele desempata. Em
  `type-name`, compara com o catálogo inteiro, e não com o conjunto; nos outros tipos, com os países
  da própria pergunta. Vale para os dois graus, em qualquer dificuldade. A tela passa `continentTag`
  (a sigla e a dica "Continente: América") a `imageTag` e põe o continente por extenso no nome acessível, com `flagLabel`.
- **Acrescentar um grupo:** uma linha em `LOOKALIKE_GROUPS`, com o grau e os códigos.
  `lookalikes.spec.ts` confere os códigos com o catálogo. Se o grupo tiver mais de um continente,
  confira se a sigla, no canto inferior direito, não cobre o que diferencia as bandeiras.

### Como criar um tipo novo

1. Em `round.ts`, acrescente o valor a `QUESTION_TYPES` (a ordem é a da configuração), o formato
   à união `Question` e o sorteio em `createQuestion`.
2. Em `round-state.ts`, trate a ação dele no `roundReducer`, terminando em `respond()`, e, se
   tiver atalhos, em `shortcutAction`.
3. Escreva a mensagem em `feedback-message.ts`, o nome em `QUESTION_TYPE_LABELS` (`config.ts`) e a
   explicação e o exemplo da ajuda em `QuestionTypesHelp.tsx`.
4. Diga em `continent-hint.ts` (`confusable`) com que países a bandeira pode ser confundida. Crie a
   tela em `src/lib/questions/`, com `QuestionTitle` e as células de `layout.tsx`, e
   ligue-a em `renderQuestion`, no `FlagQuizGame`.
5. Teste em `questions/questions.spec.tsx`, faça as stories em `questions/questions.stories.tsx`
   e acrescente o tipo a `apps/web-e2e/src/question-types.spec.ts`.

A gravação não muda de versão: `parseStoredSettings` só lê os tipos de `QUESTION_TYPES`. Quem já
tem uma configuração guardada fica sem o tipo novo até marcá-lo.

## Composição das telas

Toda tela, inclusive o esqueleto `loading`, fica dentro do `GameSheet` que `FlagQuizGame` monta
(`sheet()`); `FlagQuizSetup` só traz o conteúdo. A folha tem uma
altura mínima e é centralizada por essa medida: quando o conteúdo cresce, ela só aumenta
para baixo.

- **Abrir e fechar a folha:** ela sobe ao ser montada e desce com `closing`. Para trocar de
  tela, use `closeThen(next)`: a folha desce, `next` muda o estado e outra folha sobe. Para sair
  do jogo, `exit()`: ela desce e só então `navigate(exitHref)` carrega a página. Da última
  pergunta para o resultado, a folha é a mesma e não se move. Com movimento reduzido, tudo é
  imediato.
- **Sair:** durante a rodada, o "×" (`ExitButton`) abre um `ConfirmDialog`; na configuração e no
  resultado, sai direto (`ExitLink`). Com a janela aberta ou a folha descendo, os atalhos ficam
  desligados.
- Nos testes e2e, espere `sheetOpened(page)` antes de medir posições.
- **Pergunta** (`spread`): cabeçalho com "×", `ProgressBar` e posição ("4 de 10"); `main` em
  grid (`QUESTION_GRID`); `CodeStrip` como último filho da folha. A partir de `md`, o que é
  perguntado (bandeira ou nome) fica à esquerda, e título, resposta e feedback, à direita. No
  celular, uma coluna: pergunta, título e resposta. No DOM, a ordem é sempre título →
  pergunta → resposta → feedback: só o grid muda o lugar.
- **Ligar os pares** ocupa as duas páginas: título em cima, bandeiras à esquerda e nomes à
  direita, também no celular. As linhas das duas colunas têm a mesma altura.
- `SPREAD_COLUMNS` (`questions/layout.tsx`) dá as mesmas margens e colunas ao cabeçalho e ao `main`, para a dobra cair
  entre as duas páginas. Mude só ali.
- **Resultado** (`spread`): `ResultSummary`, que já se divide em duas colunas.
- **Configuração**: página única e mais estreita. O rodapé `sticky` tem fundo liso, porque o
  conteúdo rola por baixo dele. Dois `ScrollHint` avisam que há mais conteúdo acima (título cortado)
  ou abaixo (última seção cortada): acrescentou uma seção no fim? Mova o `lastItemRef` para ela.
  O `scroll-mt` e o `scroll-mb` dos itens do `main` somam o rodapé e esses avisos, para não
  cobrirem o foco do teclado nem o título da lista ao abrir: mudou o rodapé, confira.
- **Progresso:** `results` vem de `answers`; `current={index}` impede que a pergunta seguinte
  seja destacada durante o feedback. Até 10 perguntas, uma marca por pergunta; acima disso,
  barra contínua. A posição tem "Pergunta" em `sr-only`, para não se confundir com o total
  respondido, que a barra anuncia.
- **Placar:** na rodada infinita, `EndlessHeader` troca a barra e a posição por "Pergunta 12" e
  "9 acertos" (duas linhas no celular, uma a partir de `md`), e a `CodeStrip` mostra a posição sem
  total. "Encerrar" não pede confirmação e fica `aria-disabled` até a primeira resposta.
- **Carimbo:** `Stamp` sobre a bandeira só durante o feedback ("Visto concedido" ou "Visto
  negado" + país correto). Em "Escolher a bandeira", fica abaixo do nome, num espaço reservado; em
  "Ligar os pares", não há carimbo. É decorativo: o mesmo resultado está no nome acessível das opções
  e no `FeedbackPanel`.
- **Nome perguntado** ("Escolher a bandeira"): é o maior texto da tela. O tamanho sai da largura da
  coluna e de `fittedChars` (`questions/name-size.ts`), com um máximo por tela (`--name-max`), menor
  nos nomes com mais de 14 caracteres, que quebram entre as palavras.
- **Celulares baixos** (`short:`, até 45rem de altura): a bandeira encolhe com a altura da tela
  (`FLAG_WIDTH`), e opções e painel ficam mais compactos, para o feedback não cobrir as opções.
  Com nomes muito longos, ainda pode ser preciso rolar.
- **Nada se move ao responder:** o feedback tem altura reservada. A partir de `md`, ele fica no
  fluxo; no celular, é fixo no rodapé, e a reserva é o espaço vazio mais a `CodeStrip`.
  Mudou margens ou textos? Confira com o maior nome do catálogo em 320, 768 e 1024 px.
- A `CodeStrip` e o resto da decoração nunca mostram o país antes da resposta.

## Dificuldade

| Nível   | Bandeiras                          | Tentativas |
| ------- | ---------------------------------- | ---------- |
| Fácil   | `EASY_CODES`                       | 3          |
| Médio   | as do fácil + `MEDIUM_EXTRA_CODES` | 2          |
| Difícil | catálogo inteiro                   | 1          |

- O resto da configuração é o `DEFAULT_CONFIG` nos três. A primeira visita abre no fácil
  (`DEFAULT_SETTINGS`).
- `FlagQuizGame` guarda `QuizSettings = { difficulty, custom }`; a configuração em uso é sempre
  `activeConfig(settings, catalog)`. `custom` são os últimos ajustes do usuário: escolher um nível
  não os apaga.
- Editar qualquer opção passa por `customize` e vira "Customizado", mesmo que fique igual a um nível.
  A busca não é edição. A mudança é anunciada num `role="status"`.
- **Mudar um nível:** mexa nas listas de `difficulty.ts`. O nível é guardado só pelo nome, então a
  lista nova vale também para quem já o escolheu. Uma entrada nova do catálogo cai só no difícil;
  atualize os totais em `difficulty.spec.ts`.

## Configuração da rodada

- `QuizConfig = { questionTypes, regions, sovereignOnly, excluded, size, maxAttempts }`, com `size`
  em `5 | 10 | 20 | 'endless'` (na tela, "Infinita") e `maxAttempts` em `1 | 2 | 3 | 'unlimited'` (na tela, "Infinitas"; no estado da rodada, `Infinity`). `DEFAULT_CONFIG`, a base dos níveis: todos os tipos, os 6 continentes, sem
  filtro, sem exclusões, 10 perguntas e 3 tentativas.
- `maxAttempts` só vale para "Escrever o nome"; o controle fica sempre ativo, mesmo sem esse tipo.
- `filterCandidates` aplica continente + soberania (é o que a lista mostra);
  `selectPool` tira também os `excluded`. As exclusões são códigos guardados à
  parte dos filtros, por isso desmarcar e remarcar um continente não as perde.
- **Distratores só do conjunto:** a rodada é `createRound(selectPool(catalog, config),
rng, { size: effectiveRoundSize(config, pool.length), types: config.questionTypes })` ou, na
  infinita, `createEndlessBlock` com o mesmo conjunto. Uma bandeira excluída nunca
  aparece, nem como opção errada. Por isso o conjunto precisa de pelo menos
  `MIN_POOL_SIZE` (4) bandeiras.
- `startBlocker(config, poolSize)` diz o que impede a rodada: `'pool'` (faltam bandeiras, vem
  antes), `'types'` (nenhum tipo marcado) ou nada.
- `effectiveRoundSize`: `min(size, conjunto)`; `Infinity` com `'endless'`.

### `localStorage`

- Chave `countries:flag-quiz:config` (`CONFIG_STORAGE_KEY`), valor JSON
  `{ "version": 4, "difficulty": "easy", "custom": null }`. `custom` é nulo ou
  `{ "questionTypes": [...], "regions": [...], "sovereignOnly": false, "excluded": [...], "size": 10, "maxAttempts": 3 }`.
- Só é gravada ao acionar "Começar": nem o início direto nem sair pelo "×" gravam.
  `parseStoredSettings` valida `custom` campo a campo: o
  campo inválido volta ao padrão; continentes e códigos desconhecidos são
  descartados; `regions` ou `questionTypes` vazio volta ao padrão; JSON corrompido ou
  `version` desconhecida → nível fácil. As versões 1 (sem `questionTypes` nem
  `maxAttempts`), 2 (sem `maxAttempts`) e 3, com os campos na raiz, ainda são lidas, como
  "Customizado": o que falta fica com o padrão, e elas só são regravadas na 4 ao "Começar". O antigo `size: 'all'` ("Todas") é lido como `'endless'` em
  qualquer versão. `loadSettings`/`saveSettings` nunca lançam.
- `FlagQuizGame` recebe `storage?` (padrão `window.localStorage`, resolvido no
  `useEffect`). Testes e stories injetam um armazenamento em memória. **Mudou o
  formato?** Suba a `version` e trate a anterior em `parseStoredSettings`.

## Aleatoriedade injetável

Nada chama `Math.random()` diretamente: tudo recebe um `rng: () => number`.

```ts
import { getCountries } from '@countries/countries';
import { createRound, seededRng } from '@countries/flag-quiz';

const round = createRound(getCountries(), seededRng(42)); // sempre a mesma rodada
```

- Testes e stories usam `seededRng(n)`, por isso são determinísticos.
- `FlagQuizGame` recebe `rng` por prop (padrão `Math.random`).
- **Hidratação:** a configuração guardada é lida num `useEffect`, só no cliente, e é
  nele, ou ao "Começar", que a rodada é sorteada. O HTML do servidor mostra o esqueleto
  `loading`, então servidor e cliente nunca divergem, inclusive no início direto.

## Comportamentos que os testes garantem

- Respostas distintas, tantas quanto `effectiveRoundSize` (na infinita, elas se repetem, mas não de
  perto); 4 opções distintas com
  exatamente uma correta, em posição aleatória; até 2 distratores da mesma região,
  o resto do conjunto. Respostas e distratores vêm só do conjunto (só Oceania →
  opções só da Oceania; conjunto de 4 → sempre essas 4; excluída nunca aparece). Parecidas não se
  misturam, se houver outras para completar.
- Configuração: abre no nível fácil ou com o que está guardado; contagem por
  continente considera a soberania e desconta as excluídas; busca ignora maiúsculas e acentos; "Incluir
  todas"/"Excluir todas" valem só para as visíveis; com menos de 4 bandeiras,
  "Começar" fica `aria-disabled` e aparece "Selecione pelo menos 4 bandeiras para
  começar"; o rodapé (`aria-live`) mostra, uma por linha e com os números em
  destaque, "N bandeiras selecionadas" e "Rodada de X perguntas", ou "Rodada infinita" (o número que muda pisca e quica, não ao abrir); armazenamento que lança não quebra o jogo.
- Lista "Escolher bandeiras": é um `Disclosure`, fechado ao entrar; as bandeiras só são
  montadas na primeira abertura, e fechar não perde a busca nem as exclusões. Ao abrir
  (`scrollOnOpen`), a página rola até o título dela ficar no topo da tela.
- A bandeira perguntada usa `alt="Bandeira a identificar"`, mais o continente se houver sigla: nunca
  o nome do país.
- Nas perguntas de escolher, a escolha já avalia. Acerto: verde + "Mandou bem!".
  Erro: escolha em vermelho com `shake`, correta em verde com `bounce-reveal` (ou
  anel estático com movimento reduzido) + "Resposta correta: X".
  Os dois também carimbam a pergunta, e o carimbo some ao continuar.
- Ao escrever: Enter ou "Verificar" avaliam; texto vazio não; "Não sei" é erro. Antes da última
  tentativa, o erro não mostra o nome do país, o carimbo nem "Continuar", e nada muda de lugar. O navegador não
  sugere nem corrige o texto.
- Teclado: `1`–`4` escolhem; nos pares, `1`–`4` são as bandeiras e `5`–`8`, os nomes; no campo de
  texto, números são texto. `Enter` continua, mas não se já vinha pressionado da resposta. Ao começar (também no início direto) e a cada pergunta, o foco
  vai para o título da pergunta ou, em "Escrever o nome", para o campo; o foco vai para "Continuar" quando o
  feedback aparece; com o foco num botão, o Enter global é ignorado, para não
  avançar duas vezes.
- Tela final: o foco vai para o título (`sr-only`); "N de M acertos" (M = tamanho da rodada ou, na infinita, as respondidas), lista de erros com bandeira
  e nome, "Jogar novamente" (nova rodada com a mesma configuração), "Mudar
  configuração" (volta à configuração preenchida, com foco no título) e "Voltar ao
  início".

## Como criar um novo jogo seguindo este modelo

1. Gere a lib:
   ```bash
   npx nx g @nx/react:lib libs/games/<nome> --name=<nome> --importPath=@countries/<nome> \
     --bundler=none --unitTestRunner=vitest --linter=eslint --style=none --component=false \
     --tags=type:feature --no-interactive
   ```
2. Copie de `libs/games/flag-quiz` o `src/test-setup.ts`, o `setupFiles` do
   `vite.config.mts` e o `tsconfig.storybook.json`, que também precisa constar nas
   `references` do `tsconfig.json`. Sem isso, o Storybook não resolve
   `@countries/*` nas stories.
3. Escreva primeiro a lógica pura (`round.ts`, `*-state.ts`) com `rng` injetável e
   os testes dela.
4. Escreva o Client Component (`'use client'`) compondo `@countries/ui`, com
   testes de Testing Library e stories em `Jogos/<Nome>/...` usando `seededRng`.
   As stories aparecem sozinhas no Storybook de `libs/ui`, que carrega
   `libs/games/*/src/**/*.stories.tsx`.
5. Exporte a API em `src/index.ts`.
6. No app: registre o jogo e crie a rota (veja `apps/web/AGENTS.md`).

## Comandos

```bash
npx nx test flag-quiz
npx nx lint flag-quiz
npx nx storybook ui   # stories em "Jogos/Bandeiras"
```
