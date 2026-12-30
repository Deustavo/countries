# Design

## Context

Motivação em `proposal.md`; comportamento em `specs/`. O que molda a solução:

- **A prova de conceito existe e está sem commit**, na worktree `/home/gusta/code/countries-globo-poc` (branch `poc/globo-3d`), um commit atrás da `main`. Ela tem a lib `map-globe` (`geo.ts`, `globe-scene.ts`, `Globe.tsx`, `MapGlobeGame.tsx`, `round.ts`), o gerador do mapa e testes. Verificado nela: os 194 soberanos respondem ao toque em 1280 × 800 e num Pixel 7 emulado; a página baixa cerca de 745 KB, 227 KB deles do mapa. **Não verificado:** fluidez em celular real.
- **Configuração, níveis, gravação e folha moram em `flag-quiz`**, e o ESLint proíbe uma lib `type:feature` de importar outra.
- `FlagQuizSetup` mistura os controles comuns com os tipos de pergunta. `DifficultyCaption`, no app, lê só a chave do jogo de bandeiras.
- No CI, os testes e2e rodam contra o build de produção.

## Goals / Non-Goals

**Goals:**

- Um só lugar para as regras de conjunto, nível e gravação dos dois jogos.
- Lógica do globo testável sem WebGL.
- three.js só na página do jogo, e só depois de ela abrir.

**Non-Goals:**

- Unificar os estados das rodadas (`round-state.ts`): os jogos têm fluxos diferentes.
- Um motor de mapas genérico (camadas, rótulos, imagens).

## Decisions

### 1. Desenho com three.js e polígonos próprios

Aproveitar `globe-scene.ts` da prova de conceito: cada país é uma malha triangulada sobre a esfera, tudo em 4 chamadas de desenho, com cor por vértice. O clique é calculado por geometria (raio na esfera → latitude e longitude → ponto no polígono), e não pela imagem. Só desenha quando algo muda.

- Alternativa: `react-globe.gl`. Descartada: pacote bem maior, com menos controle sobre toque, tolerância e marcadores.
- Alternativa: canvas 2D com `d3-geo`. Mais leve, mas redesenharia cerca de 80 mil pontos por quadro na CPU do celular.
- Alternativa: textura com o mapa pintado. Descartada: borra no zoom.

### 2. Lib `game-kit` para o que é comum

Nova lib `libs/games/game-kit`, tag `type:game-kit`: pode importar `type:ui` e `type:data`, e só `type:feature` e `type:app` a importam. Saem de `flag-quiz` para ela, sem mudança de comportamento:

| O que                | Conteúdo                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Conjunto             | `PoolConfig` (`regions`, `sovereignOnly`, `excluded`, `size`, `maxAttempts`), filtros e contagens   |
| Dificuldade          | listas de países, `GameSettings<C>`, `activeConfig`, `selectDifficulty`, `customize`                |
| Gravação             | leitura campo a campo e gravação, parametrizadas por chave, versão e campos próprios do jogo        |
| Sorteio              | `rng`, `shuffle`, `sample` e a regra de repetição da rodada infinita                                |
| Telas                | `GameSheet`, `ExitLink`, `ExitButton`, `EndlessHeader`, `RoundSetup`                                |

`RoundSetup` é a configuração atual sem os tipos de pergunta: cada jogo passa os próprios controles, que ficam logo depois da dificuldade, e os textos ("bandeiras" ou "países"). `QuizConfig` passa a ser `PoolConfig & { questionTypes }`; a do globo, `PoolConfig & { prompt: 'both' | 'flag' | 'name' }`.

A chave `countries:flag-quiz:config`, a versão 4 e a leitura das versões 1 a 3 não mudam. Os testes atuais do jogo de bandeiras são a garantia: só os caminhos de import deles podem mudar.

- Alternativa: copiar o código para `map-globe`. Descartada: duas cópias das listas, da gravação e de uma tela de 300 linhas.
- Alternativa: pôr em `libs/ui`. Descartada: ela não pode ter lógica de domínio.

### 3. Conjunto do globo

É o catálogo menos as 4 nações do Reino Unido (`GB-*`), que o mapa não separa: 237 entradas. As listas dos níveis são as do `game-kit`, cruzadas com esse conjunto.

| Nível   | Países | Tentativas |
| ------- | ------ | ---------- |
| Fácil   | 57     | 3          |
| Médio   | 154    | 2          |
| Difícil | 237    | 1          |

Entradas sem contorno no mapa (Tuvalu, Gibraltar, Martinica, Tokelau, Ilhas Cocos e Ilha Christmas) entram no `world.json` como ponto, sempre com marcador. O gerador falha se uma entrada ficar sem contorno e sem ponto.

Só o conjunto da rodada tem marcadores. Com os 237, o Caribe e a Europa ficariam cobertos deles no celular, e um marcador fora do conjunto nunca seria a resposta.

### 4. Selecionar e confirmar

O primeiro toque seleciona; "Confirmar" ou um novo toque no mesmo país responde. Vale em todos os níveis e aparelhos, sem opção na configuração: um só jeito de jogar, e o toque acidental não custa nada nem no difícil.

- **Segundo toque como atalho:** evita levar o dedo ao botão a cada resposta. Só confirma 500 ms depois da seleção, para um toque duplo não responder sem querer.
- **Botões:** "Não sei" e "Confirmar" ficam numa barra fixa abaixo do globo, com altura reservada. O painel de feedback a substitui, sem mudar o tamanho do globo.
- **Cor da seleção:** própria, com contorno mais grosso, para não depender só da cor. O marcador de um país pequeno selecionado também muda.

A prova de conceito responde no primeiro toque, então o `onPick` da cena passa a selecionar. O estado da rodada fica num reducer puro em `map-globe` (`answering`, com `selected` e os países já errados → `feedback` → `finished`). O instante do toque entra na ação, para o reducer continuar puro e testável. As cores do globo derivam do estado.

- Alternativa: só o botão. Descartada: mais lento, sem ganho de segurança.
- Alternativa: responder no primeiro toque, como na prova de conceito. Descartada a pedido do usuário.

### 5. Tela da rodada

A rodada ocupa a altura da tela, com cabeçalho, pergunta e globo, sem `GameSheet`. Ela usa `screenMotion` e `useScreenClosed`, de `@countries/ui`, para subir e descer como a folha. Configuração e resultado usam `GameSheet`.

Ao mostrar a resposta, a câmera centraliza o país na parte livre do globo, acima do painel de feedback, e não no centro do canvas.

O canvas fica montado durante toda a rodada; reconstruir a cena a cada pergunta custaria a triangulação de novo. Ela é descartada ao sair da rodada.

### 6. Dificuldade na página inicial

`DifficultyCaption` recebe a função de leitura do jogo. Cada lib de jogo tem uma entrada leve (`@countries/map-globe/difficulty`, como já existe em `flag-quiz`), sem telas, three.js nem catálogo. O registro (`games.ts`) continua serializável: `showsDifficulty` fica, e a escolha da função é feita pelo `slug`, num componente cliente.

### 7. Mapa-múndi do cartão

O mesmo gerador cria `apps/web/public/globe/world-map.svg` a partir dos contornos 1:110m, com as cores do globo, em projeção Natural Earth (um polinômio curto, sem dependência). O cartão o usa como `<img>`, sem JavaScript a mais. Limite: 40 KB sem compressão.

No registro, `previewFlags` vira `preview: { flags: string[] } | { image: string }`. O `MapIcon` continua na lib, para jogos anunciados.

"Logo da tela inicial" foi entendido como essa ilustração do cartão. O favicon não muda.

### 8. Testes do globo

- `geo.ts`, o reducer e a configuração: Vitest, sem WebGL.
- Tela do jogo: o componente do globo é trocado por um falso, com um botão por país.
- E2e: para achar um país na tela, o teste liga um sinalizador antes de abrir a página (`addInitScript`), e só então o jogo expõe a cena em `window`. Assim funciona também no build de produção, onde a prova de conceito não expunha nada.
- Um teste percorre os 237 países, com mouse e com toque, e confere que cada um é selecionado.

## Risks / Trade-offs

- [A barra de botões tira altura do globo em telas baixas] → Pergunta e barra compactas em 320 × 568 e com o celular deitado; conferido na tarefa 4.5.
- [Lentidão em celular real, ainda não medida] → A primeira tarefa é testar a prova de conceito num aparelho, antes de investir no resto. Se for lento: limitar a resolução do canvas e usar contornos 1:110m enquanto o globo se move.
- [Mover código do jogo de bandeiras pode quebrá-lo] → A extração é uma etapa própria, sem mudar comportamento, com todos os testes dele passando antes de seguir.
- [Página mais pesada: three.js e mapa] → Baixados só ao abrir o jogo; a página inicial não pode crescer, exceto pelo SVG. Verificado no build.
- [Fronteiras e disputas são sensíveis] → Regra única e documentada (spec "Áreas em disputa"), concentrada no gerador.
- [Usuário cego não consegue localizar países] → O jogo depende da visão. Os controles e resultados são acessíveis, mas a mira não anuncia o país, porque isso daria a resposta.
- [WebGL indisponível ou contexto perdido] → Mensagem com "Tentar de novo", que recria a cena.

## Migration Plan

1. Levar o código da prova de conceito para uma branch a partir da `main` atual.
2. O cartão só deixa de ser "Em breve" na última etapa; até lá, a rota existe sem link.
3. Para voltar atrás, basta marcar o jogo como `comingSoon`: nada guardado pelo jogo de bandeiras muda.
