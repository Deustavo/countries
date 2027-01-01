# libs/games/map-globe — jogo "Países no mapa"

Tag Nx: `type:feature`. Pode importar `type:game-kit` (`@countries/game-kit`), `type:ui`
(`@countries/ui`) e `type:data` (`@countries/countries`). Não importa outro jogo.

O jogador vê uma bandeira e um nome, encontra o país num globo 3D (three.js) e confirma. As telas
ficam em `/jogos/mapa` (rodada), `/jogos/mapa/configurar` e `/jogos/mapa/online` (partida contra outra
pessoa, veja [Modo online](#modo-online)). Níveis, conjunto, gravação e a tela de
configuração vêm do [`game-kit`](../game-kit/AGENTS.md).

## Mapa do código

| Arquivo                     | O que faz                                                                                                              |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `src/lib/config.ts`         | Configuração: `prompt`, `globeCatalog` (sem `GB-*`), leitura e gravação; `matchConfig` e `matchPool` da partida online |
| `src/lib/round.ts`          | Sorteio das perguntas (`rng` injetável)                                                                                |
| `src/lib/round-state.ts`    | Reducer da rodada: seleção, confirmação, tentativas, feedback, fim                                                     |
| `src/lib/messages.ts`       | Textos dos avisos e do painel                                                                                          |
| `src/lib/geo.ts`            | Leitura do mapa, triangulação e `pickArea` (que país foi tocado), sem three.js                                         |
| `src/lib/colors.ts`         | Cores do mapa e dos estados; também usadas pelo gerador                                                                |
| `src/lib/globe-scene.ts`    | three.js: desenho, câmera e gestos. Não conhece as regras do jogo                                                      |
| `src/lib/Globe.tsx`         | `<canvas>`, teclado, mira, zoom, carregamento e falha; `loadWorld` e `preloadGlobe`                                    |
| `src/lib/GlobeScreen.tsx`   | Tela cheia da pergunta, sobre o fundo do site, em pé ou deitada (`flat`)                                               |
| `src/lib/GlobeRound.tsx`    | Pergunta, barra "Não sei"/"Confirmar", avisos e painel; não guarda estado. Aceita `header` e `feedbackExtra`           |
| `src/lib/MapGlobeSetup.tsx` | `RoundSetup`, do `game-kit`, com "Mostrar na pergunta"                                                                 |
| `src/lib/MapGlobeGame.tsx`  | Junta tudo: configuração, rodada, resultado e saída                                                                    |
| `src/lib/online/`           | Modo online: contrato, efeito local das ações e telas (veja [Modo online](#modo-online))                               |
| `src/index.ts`              | Entrada das telas                                                                                                      |
| `src/difficulty.ts`         | Entrada leve, só com a dificuldade guardada, para a página inicial                                                     |
| `src/online.ts`             | Entrada `@countries/map-globe/online`: só `MapOnlineMatch`, para o jogo sozinho não carregar o online                  |

## Regras

- **Tocar seleciona; confirmar responde.** A resposta vale pelo botão ou por um novo toque no país
  selecionado, no mínimo 500 ms depois (`CONFIRM_DELAY`), para um toque duplo não responder.
- **Nada revela a resposta antes da hora:** com um país selecionado, nenhum texto, visível ou de
  leitor de tela, diz qual é. Em "Só a bandeira", o texto alternativo dela também não.
- **Marcadores:** um país do conjunto com menos de 12 px na tela (`MARKER_BELOW`) ganha um marcador
  tocável. Os de fora do conjunto só o têm enquanto estão destacados.
- **Toque:** em terra, vale o país do ponto, e o marcador só com o toque em cima dele. No mar, vale
  o litoral ou o marcador mais próximo, dentro da tolerância, maior para o dedo.
- **Reino Unido:** o globo mostra o país inteiro, e por isso as nações (`GB-*`) ficam fora do jogo.
- **Áreas em disputa:** Somalilândia conta como Somália e Chipre do Norte como Chipre
  (`codeByAtlasName`, no gerador).
- **Movimento reduzido:** a câmera muda na hora, sem giro nem inércia.
- O three.js e o mapa só são baixados quando `Globe` monta ou quando alguém chama `preloadGlobe` (a
  contagem da partida online). Não importe `globe-scene.ts` de outro arquivo a não ser por `import()` ou
  `import type`.
- **Um mapa só:** `loadWorld(worldUrl)` baixa o `world.json` uma vez por endereço e o guarda (e o esquece
  se falhar, para "Tentar de novo" baixar outra vez). O globo, a pré-carga e quem precisa dos nomes usam
  ele: não faça outro `fetch` do mapa.

## Modo online

Duas pessoas procuram os mesmos países, cada uma no próprio ritmo, em até 2 minutos: 10 países soberanos
do nível médio, com "Bandeira e nome" na pergunta e 3 tentativas por país (`matchConfig` e `matchPool`, em
`config.ts`; `MATCH_MAX_ATTEMPTS`). Entrada própria, `@countries/map-globe/online`, aberta pela rota
`/jogos/mapa/online`. O que não é do mapa (conexão, fila, contagem, cronômetro, espera, avisos, resultado)
está no [`game-kit`](../game-kit/AGENTS.md#modo-online), com `layout="full"`; aqui, em
`src/lib/online/`, fica só o que é do jogo:

| Arquivo                 | O que é                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `protocol.ts`           | Ações do mapa (`guess` com o código do país, `give-up`) e `MapCurrentQuestion`; reexporta o contrato comum                   |
| `optimistic.ts`         | `applyLocally`: o efeito de uma ação na tela antes da confirmação da API, com o `roundReducer` (`guess` = `tap` + `confirm`) |
| `game.ts`               | `MAP_MATCH`: fila (`/queue/map`), chave da credencial (`countries:map-globe:match`) e `applyLocally`                         |
| `MapOnlineQuestion.tsx` | A pergunta no globo do jogo sozinho (`GlobeScreen` + `GlobeRound`), com o cabeçalho da partida e os pontos                   |
| `MapOnlineMatch.tsx`    | O `OnlineMatch` do `game-kit` em tela cheia, com a pré-carga do globo e a revisão por bandeira e nome                        |
| `messages.ts`           | Textos só do mapa: resumo das regras, revisão vazia e faixa de código                                                        |
| `fake-api.ts`           | A API falsa do `game-kit`, mais `countryOf`, `playingView` e `finishedView` do mapa                                          |

- A tela responde na hora e o servidor decide, e a credencial é secreta: as regras estão no `game-kit`.
- **A seleção não sai do navegador.** Tocar e trocar de país ficam só na tela; vão para a API apenas a
  resposta confirmada (`guess`) e o "Não sei" (`give-up`).
- **Os nomes vêm do mapa, não da API.** A API manda só os códigos dos países errados (`misses`); a tela
  tira os nomes do `world.json`, por `loadWorld`.
- **O globo começa a carregar na contagem**, quando a dupla já foi formada (`preparing` →
  `preloadGlobe`), e nunca na busca: quem está na fila não baixa o three.js nem o mapa.
- **`GlobeRound` é o mesmo do jogo sozinho.** A partida passa `header` (o cabeçalho dela, com a própria
  saída; com ele, a confirmação de abandonar do jogo sozinho não abre) e `feedbackExtra` (os pontos). Como o
  `GlobeRound` lê a pergunta pela posição (`questions[index]`, `answers[index]`), a tela online preenche
  as posições anteriores com a pergunta atual; elas não aparecem.
- **A API copia arquivos daqui:** `config.ts`, `round.ts`, `round-state.ts`, `colors.ts` (o reducer importa
  um tipo dele) e `online/protocol.ts`, além do catálogo, do `game-kit/settings` e do
  `game-kit/online/protocol` (lista em `tools/sync-game.mjs`, no `countries-api`). Por isso eles continuam
  puros: sem React, sem three.js e sem `geo.ts`. Mudou um deles? Rode `npm run sync:game` e
  `npm run check` lá.
- Mudou o contrato de um jeito que a página antiga não entende? Suba `PROTOCOL_VERSION` e publique a API antes do
  site.

Para jogar em desenvolvimento, rode `npm run dev` nos dois repositórios (a API em `../countries-api`) e abra
"Jogar online" no cartão de "Países no mapa" em duas abas.

## Mapa gerado — não edite à mão

`npx nx run map-globe:generate` (`tools/scripts/generate-globe.ts`) cria, em
`apps/web/public/globe/`:

- `world.json`: contornos, pontos e nomes do globo;
- `world-map.svg`: mapa-múndi do cartão da página inicial, com no máximo 40 KB.

A saída é determinística: rodar de novo sem mudar as fontes não gera diff. O script falha se uma
entrada do catálogo ficar fora do globo. Rode-o depois de mudar o catálogo ou `colors.ts`.

## Testes

- Regras: `round-state.spec.ts`, `config.spec.ts` e `geo.spec.ts` (que acha as 237 entradas).
- Telas: `MapGlobeGame.spec.tsx` usa um globo falso, porque o jsdom não tem WebGL.
- Online: `optimistic.spec.ts`, `MapOnlineQuestion.spec.tsx` e `MapOnlineMatch.spec.tsx`, com a API falsa. O
  globo falso é mockado com `importOriginal`, para `loadWorld` e `preloadGlobe` continuarem os de verdade,
  e o `fetch` do mapa é stubado (`vi.stubGlobal`).
- Globo de verdade: `apps/web-e2e/src/map-globe*.spec.ts`. Um deles seleciona os 237 países, com
  mouse e com toque. Os testes ligam `window.__exposeGlobe` antes de abrir a página, e a cena fica
  em `window.__globe`, também no build. As ajudas estão em `apps/web-e2e/src/globe.ts`.
- Online no navegador: `apps/web-e2e/src/online-map-match.spec.ts`, com a API simulada e o globo de verdade;
  e `apps/web-e2e/online/map-match.spec.ts`, partida com a API de verdade (`npm run e2e:online`), que roda
  com um worker só, porque a fila é uma para todo mundo.

```bash
npx nx test map-globe
npx nx lint map-globe
npx nx run map-globe:generate
npx nx storybook ui   # stories em "Jogos/Mapa" (as do online, em "Jogos/Mapa/Online")
```
