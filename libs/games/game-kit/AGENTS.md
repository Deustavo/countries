# libs/games/game-kit — o que os jogos têm em comum

Tag Nx: `type:game-kit`. Pode importar `type:ui` (`@countries/ui`) e `type:data`
(`@countries/countries`); só jogos (`type:feature`) e o app a importam. **Não conhece nenhum jogo**: o
que muda de um para outro chega por parâmetro.

## Entradas

| Entrada                               | O que traz                                             | Quem usa                                             |
| ------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- |
| `@countries/game-kit/settings`        | Só lógica pura, sem React, telas nem catálogo          | Lógica dos jogos e a entrada `difficulty` de cada um |
| `@countries/game-kit`                 | O mesmo, mais as telas e a busca (`matchesSearch`)     | Telas dos jogos                                      |
| `@countries/game-kit/online/protocol` | Contrato comum do modo online: só tipos e constantes   | `online/protocol.ts` de cada jogo e a API            |
| `@countries/game-kit/online/players`  | Quantas pessoas há em cada jogo e se a API está no ar  | Página inicial                                       |
| `@countries/game-kit/online`          | Modo online: `MatchClient`, `useMatch`, `OnlineMatch`… | Entrada `online` de cada jogo                        |
| `@countries/game-kit/online/testing`  | API falsa (`FakeApi`, `memoryStorage`, `autoReply`)    | Testes e stories do modo online                      |

A página inicial lê a dificuldade pela entrada leve. Importar dela algo com React ou `getCountries`
faria a página inicial baixar tudo isso. Do mesmo jeito, só as páginas online importam
`@countries/game-kit/online`: nem `@countries/game-kit` nem a tela do jogo sozinho a reexportam. Para
saber quem está online, a página inicial usa `@countries/game-kit/online/players`, que não traz as telas:
não importe nela nada além do contrato.

## Arquivos

| Arquivo                       | O que é                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/rng.ts`              | `Rng`, `seededRng(seed)`, `shuffle`, `sample`                                                                                                           |
| `src/lib/draw.ts`             | `drawUnrepeated(pool, previous, rng)`: próximo país da rodada infinita, sem repetir os recentes                                                         |
| `src/lib/pool.ts`             | `PoolConfig`, `DEFAULT_POOL_CONFIG`, `REGIONS`, `MIN_POOL_SIZE`, `filterCandidates`, `selectPool`, `effectiveRoundSize`, `attemptLimit`, `regionCounts` |
| `src/lib/difficulty.ts`       | `EASY_CODES`, `MEDIUM_EXTRA_CODES`, `GameSettings<C>`, `customize`, `createLevels(defaults)`                                                            |
| `src/lib/settings-storage.ts` | `createSettingsStorage(format)`, `browserStorage`, `ConfigStorage`                                                                                      |
| `src/lib/search.ts`           | `matchesSearch`: busca por nome                                                                                                                         |
| `src/lib/RoundSetup.tsx`      | Tela de configuração da rodada (controlada)                                                                                                             |
| `src/lib/GameSheet.tsx`       | `GameSheet` (mesa + folha `Paper`, que sobe e desce), `ExitLink`, `ExitButton`, `exitLinkHandler`                                                       |
| `src/lib/EndlessHeader.tsx`   | Cabeçalho da rodada infinita: "×", placar e "Encerrar"                                                                                                  |
| `src/lib/useScreenChange.ts`  | Troca de telas: a atual desce, o estado muda e a próxima sobe                                                                                           |

## Configuração de um jogo

Cada jogo soma os próprios campos a `PoolConfig` e cria os níveis e a gravação a partir dela:

```ts
type MyConfig = PoolConfig & { prompt: Prompt };
const DEFAULT_CONFIG: MyConfig = { ...DEFAULT_POOL_CONFIG, prompt: 'both' };

const { levelConfig, activeConfig, selectDifficulty } = createLevels(DEFAULT_CONFIG);
const { loadSettings, loadDifficulty, saveSettings } = createSettingsStorage({
  key: 'countries:<slug>:config', // uma chave por jogo
  version: 1,
  parseOwn: (data) => ({ prompt: parsePrompt(data.prompt) }), // nunca lança; inválido → padrão
});
```

- `GameSettings = { difficulty, custom }`; a configuração em uso é sempre `activeConfig(settings, catalog)`.
- **Níveis:** as listas valem para todos os jogos, cruzadas com o catálogo que cada um passa. Mudou uma
  lista? Atualize os totais em `difficulty.spec.ts` de cada jogo. O nível é guardado só pelo nome, então
  a lista nova vale também para quem já o escolheu.

| Nível   | Países                             | Tentativas |
| ------- | ---------------------------------- | ---------- |
| Fácil   | `EASY_CODES`                       | 3          |
| Médio   | os do fácil + `MEDIUM_EXTRA_CODES` | 2          |
| Difícil | catálogo inteiro do jogo           | 1          |

- **Gravação:** JSON `{ version, difficulty, custom }`, validado campo a campo. Mudou o formato? Suba a
  `version` do jogo e trate a anterior. `flatVersions` são versões com os campos na raiz (só o jogo de
  bandeiras tem). Nada lança com o armazenamento bloqueado.

## `RoundSetup`

- `words` diz como a tela chama o que é escolhido ("bandeiras" ou "países") e o gênero, para a
  concordância. `children` recebe `update` e devolve os controles próprios do jogo, que ficam logo
  depois da dificuldade. `blockerMessage` impede a rodada; a falta de países é avisada antes dele.
- **Básicas e avançadas:** dificuldade, controles do jogo e tamanho da rodada ficam sempre visíveis.
  Continentes, soberania, tentativas e a lista ficam em "Configurações avançadas", um `Disclosure`
  fechado ao entrar, ou aberto se já faltam países. Opção nova comum aos jogos: só vai para as básicas
  se a maioria das pessoas a muda. Nos testes, abra a seção antes de procurar uma opção avançada (no
  e2e, `openAdvanced`).
- Vai dentro de um `GameSheet`. O rodapé `sticky` tem fundo liso, porque o conteúdo rola por baixo
  dele. Dois `ScrollHint` avisam que há mais conteúdo acima ou abaixo: acrescentou uma seção no fim?
  Mova o `lastItemRef` para ela. O `scroll-mt` e o `scroll-mb` dos itens somam o rodapé e esses
  avisos: mudou o rodapé, confira o foco do teclado.

## Trocar de tela

`useScreenChange()` devolve `closing`, `onClosed` e `screenKey`, para a tela aberta, e as ações:
`closeThen(next)` troca de tela, e `closeAndLeave(leave)` sai do jogo. Com movimento reduzido, tudo é
imediato. A folha é centralizada pela altura mínima: quando o conteúdo cresce, ela só aumenta para baixo.

## Modo online

O que toda partida online tem, qualquer que seja o jogo: fila, conexão, contagem, cronômetro, andamento do
adversário, espera pelo outro, avisos e resultado. Fica em `src/lib/online/`; cada jogo põe as próprias
regras e a tela da pergunta no seu `src/lib/online/` e tem a sua entrada `@countries/<jogo>/online`.

| Arquivo           | O que é                                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `protocol.ts`     | Contrato comum: fila, erros, sinal de vida, prazos e `MatchView` genérico. Só tipos e constantes                       |
| `players.ts`      | `createPlayersStore` (consulta `/players`) e `playersLabel`. Sem React; só importa o contrato                          |
| `match-client.ts` | `MatchClient`: busca, entrada na partida, reconexão e ações pendentes. Sem React; relógio e WebSocket injetáveis       |
| `useMatch.ts`     | `useMatch` (liga o `MatchClient` à tela) e `useNow` (relógio que redesenha)                                            |
| `OnlineMatch.tsx` | `OnlineMatch` genérico e as peças do cabeçalho: `MatchHeader`, `MatchCountdown`, `MatchStanding`, `ReconnectingNotice` |
| `messages.ts`     | Textos comuns (`ONLINE_TEXTS`, `formatPoints`, resultado e avisos)                                                     |
| `fake-api.ts`     | API falsa, pela entrada `/online/testing`                                                                              |
| `test-game.tsx`   | Jogo de mentira dos testes e stories daqui; não é exportado                                                            |

- **O que cada jogo dá** (`MatchGame`): `queuePath` (a fila dele na API), `ticketKey` (a chave do
  `sessionStorage`, uma por jogo, para um não retomar a partida do outro), `applyLocally` e, se precisar,
  `prepareAction` (ex.: cortar um texto no tamanho que a API aceita). Os tipos do jogo entram nos genéricos
  `<Current, Question, Mistake, Action>`; `Current` precisa ter `answer` (`null` antes da resposta).
- **`OnlineMatch`** recebe, além do `game`: `rules` (resumo das regras na busca), `renderQuestion` (a tela
  da pergunta atual), `mistakeItem` (a linha de cada erro na revisão), `reviewEmptyMessage` e `codeLabel`.
  `renderQuestion` recebe a visão do jogador, `header` (o `MatchHeader` pronto), `paused`, `onAction`,
  `onContinue` e `onExit` (abre a confirmação de abandonar).
  - `layout="sheet"` (padrão): a pergunta fica numa `GameSheet` com a faixa de código; a tela põe o `header`
    onde quiser (ex.: no topo, com `headerClassName` para as margens).
  - `layout="full"`: sem folha, para uma pergunta em tela cheia (ex.: o globo). A tela monta o cabeçalho com
    `header` ou com as peças exportadas, e cuida da própria subida e descida com `closing` e `onClosed`: sem
    chamar `onClosed`, sair não acontece. Depois da última pergunta, a espera pelo outro volta à folha.
  - `preparing` é montado durante a contagem, para adiantar o que demora a carregar.
- **A tela responde na hora; o servidor decide.** Toda ação do jogador aparece sem esperar a rede
  (`applyLocally`, com o mesmo reducer que a API usa) e fica pendente até o `handled` da API passar do `id`
  dela. A tela é sempre o último estado confirmado mais as pendentes. Pontos, acerto e tempo vêm só da API.
  Ação nova segue o mesmo caminho: nunca espere a resposta para mudar a tela.
- **Jogadores online** (`createPlayersStore({ apiUrl })`): um store por página, para `useSyncExternalStore`
  (`subscribe`, `getSnapshot`, `getServerSnapshot`). O estado é `checking` (ainda sem resposta), `online`,
  com `players` por jogo, ou `offline`. Consulta do primeiro ao último assinante, só com a página visível:
  ao começar, ao voltar a ser vista, 60 s depois de cada resposta e, offline, a cada 20 s. Falha, mais de
  5 s, resposta fora do contrato ou falta de `apiUrl` é `offline`; 429 mantém o estado. Um jogo que falta
  em `players` está disponível, sem número.
- **A credencial da partida é secreta:** vai só na mensagem `join` e fica no `sessionStorage`, na chave do
  jogo. Nunca a ponha num endereço nem num registro.
- **A API copia `protocol.ts`** (`@countries/game-kit/online/protocol`, lista em `tools/sync-game.mjs`, no
  `countries-api`). Mudou? Rode `npm run sync:game` e `npm run check` lá. Mudança que a página antiga não
  entende: suba `PROTOCOL_VERSION` e publique a API antes do site.
- Nos testes, use `FakeApi` e `memoryStorage` de `/online/testing`; nas stories, `autoReply(view)`.

## Comandos

```bash
npx nx test game-kit
npx nx lint game-kit
npx nx storybook ui   # stories em "Jogos/Comum" e "Jogos/Online"
```
