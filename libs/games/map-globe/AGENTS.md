# libs/games/map-globe — jogo "Países no mapa"

Tag Nx: `type:feature`. Pode importar `type:game-kit` (`@countries/game-kit`), `type:ui`
(`@countries/ui`) e `type:data` (`@countries/countries`). Não importa outro jogo.

O jogador vê uma bandeira e um nome, encontra o país num globo 3D (three.js) e confirma. As telas
ficam em `/jogos/mapa` (rodada) e `/jogos/mapa/configurar`. Níveis, conjunto, gravação e a tela de
configuração vêm do [`game-kit`](../game-kit/AGENTS.md).

## Mapa do código

| Arquivo                     | O que faz                                                                      |
| --------------------------- | ------------------------------------------------------------------------------ |
| `src/lib/config.ts`         | Configuração: `prompt`, `globeCatalog` (sem `GB-*`), leitura e gravação        |
| `src/lib/round.ts`          | Sorteio das perguntas (`rng` injetável)                                        |
| `src/lib/round-state.ts`    | Reducer da rodada: seleção, confirmação, tentativas, feedback, fim             |
| `src/lib/messages.ts`       | Textos dos avisos e do painel                                                  |
| `src/lib/geo.ts`            | Leitura do mapa, triangulação e `pickArea` (que país foi tocado), sem three.js |
| `src/lib/colors.ts`         | Cores do mapa e dos estados; também usadas pelo gerador                        |
| `src/lib/globe-scene.ts`    | three.js: desenho, câmera e gestos. Não conhece as regras do jogo              |
| `src/lib/Globe.tsx`         | `<canvas>`, teclado, mira, zoom, carregamento e falha                          |
| `src/lib/GlobeScreen.tsx`   | Tela cheia da pergunta, sobre o fundo do site, em pé ou deitada (`flat`)       |
| `src/lib/GlobeRound.tsx`    | Pergunta, barra "Não sei"/"Confirmar", avisos e painel; não guarda estado      |
| `src/lib/MapGlobeSetup.tsx` | `RoundSetup`, do `game-kit`, com "Mostrar na pergunta"                         |
| `src/lib/MapGlobeGame.tsx`  | Junta tudo: configuração, rodada, resultado e saída                            |
| `src/index.ts`              | Entrada das telas                                                              |
| `src/difficulty.ts`         | Entrada leve, só com a dificuldade guardada, para a página inicial             |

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
- O three.js e o mapa só são baixados quando `Globe` monta. Não importe `globe-scene.ts` de outro
  arquivo a não ser por `import()` ou `import type`.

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
- Globo de verdade: `apps/web-e2e/src/map-globe*.spec.ts`. Um deles seleciona os 237 países, com
  mouse e com toque. Os testes ligam `window.__exposeGlobe` antes de abrir a página, e a cena fica
  em `window.__globe`, também no build. As ajudas estão em `apps/web-e2e/src/globe.ts`.

```bash
npx nx test map-globe
npx nx lint map-globe
npx nx run map-globe:generate
```
