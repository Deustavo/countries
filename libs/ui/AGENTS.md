# libs/ui — design system

Tag Nx: `type:ui`. **Não importa nenhuma outra lib do workspace**: o lint
(`@nx/enforce-module-boundaries`) falha se importar.

Componentes visuais reutilizáveis com a identidade de passaporte do site (capa e papel),
documentados no Storybook.

## Regras

1. **Sem lógica de domínio.** Os componentes não sabem o que é um país, uma rodada
   ou uma pontuação de jogo. Recebem dados prontos por props (`label`, `imageSrc`,
   `value`/`max`…) e avisam ações por callbacks (`onSelect`, `onContinue`).
   Exemplo: `ResultSummary` recebe `mistakes: { id, imageSrc, label }[]`, não `Country[]`.
2. **Sem dependências de framework.** Nada de `next/*`. Para um link com cara de
   botão, o app usa `buttonClasses()` no seu próprio `<Link>`. Slots como
   `action`/`actions` aceitam `ReactNode`.
3. **Toda variação tem story.** Cada valor de `variant`/`state`/`size` tem uma story
   própria (ex.: `OptionButton` tem `Idle`, `SelectedCorrect`, `SelectedWrong`,
   `RevealCorrect`, `Disabled`).
4. **Todo componente tem teste** (`*.spec.tsx`, Vitest + Testing Library) cobrindo
   papel ARIA, nome acessível e callbacks.
5. **`'use client'` em quem usa hooks ou APIs do navegador** (ex.: `FeedbackPanel`).
   Os demais ficam sem a diretiva, para poderem ser renderizados em Server
   Components do app (ex.: `GameCard` na página inicial).
6. **Textos de interface em pt-BR**, com valores padrão sobrescrevíveis por prop
   (ex.: `continueLabel = 'Continuar'`).

## Estrutura e nomenclatura

```
src/
  index.ts                     # API pública: exporta componentes e tipos
  styles/ticket.css            # recortes, picote e canhoto das opções de resposta
  styles/theme.css             # tokens Tailwind v4 (cores da capa e do papel, fontes, raios, animações)
  lib/
    cx.ts                      # junta classes
    key.ts                     # forma de tecla dos botões e das escolhas
    screen-motion/             # subida e descida das telas (`screenMotion`, `useScreenClosed`)
    theme/theme.ts             # tema do site: ler, aplicar, guardar e script inicial
    <nome-em-kebab>/
      <NomeEmPascal>.tsx       # componente (export nomeado, nunca default)
      <NomeEmPascal>.spec.tsx  # testes
      <NomeEmPascal>.stories.tsx
```

- Props: `<Nome>Props`, exportadas junto do componente no `index.ts`.
- Stories: título `Componentes/<Nome>` (ou `Fundamentos/...` para tokens); nomes de
  story em PascalCase, podendo ser em português (`ComErros`, `Perfeito`).
- Novo componente → exporte em `src/index.ts`.

## Estilo

- Tailwind v4 com os tokens de `src/styles/theme.css`: `bg-success-soft`,
  `text-danger-ink`, `text-on-brand`, `rounded-button`, `animate-shake`…
- O app (`apps/web/src/app/global.css`) e o Storybook (`.storybook/storybook.css`)
  importam o mesmo `theme.css`, e os dois têm `@source` apontando para `libs/`.
- Texto sobre cor: use os pares com contraste ≥ 4.5:1 — `on-brand` sobre `brand-strong`,
  branco sobre `success-strong`/`danger-strong`, ou `*-ink` sobre `*-soft`. Nunca
  `text-white` sobre `brand-strong`: na capa escura ele é dourado. Os tons base
  (`success`, `danger`, `brand`) servem só para bordas e decoração.
- Borda de botão, chip e interruptor é `ink`; `line-strong` fica para campos e seções.
- `short:` vale em celulares baixos (menos de 45rem de altura): use para compactar o que
  precisa caber na tela sem rolar. `flat:` vale com o celular deitado (menos de 30rem de altura). As
  duas estão definidas em `theme.css`.
- Bandeira com cantos bem arredondados: máscara por cima, como em `FlagImage`. Cortar a
  imagem com `border-radius` deixa vazar a cor de baixo do SVG (ex.: Gibraltar).
- Checkbox oculto num bloco grande: `absolute inset-0 opacity-0`, e não `sr-only`, para o
  navegador rolar até o bloco inteiro ao focar (ex.: `SelectableTile`).
- Botões têm forma de tecla (`lib/key.ts`): raio `--radius-key` (`rounded-key`) e uma base de 4 px, que
  é uma sombra e não ocupa espaço. Deixe pelo menos 4 px livres abaixo do botão, além do espaço
  até o próximo. Pressionada, a tecla desce 4 px e a base some.
  - A cor da base é `--key-edge`: `brand-edge`, `success-edge` ou `danger-edge`, conforme a variante,
    e `ink` no botão secundário e nas escolhas.
  - Indisponível (`disabled` ou `aria-disabled`): esmaecida, sem base e sem afundar. A variante
    `available:`, definida em `theme.css`, vale só para o que pode ser acionado.
  - `ToggleChip` e `SegmentedControl` ficam afundados quando marcados, sem mudar de tamanho.
  - Não têm essa forma: opções de resposta, `Switch`, `Disclosure`, `SelectableTile`, campos e
    botões só com ícone e sem moldura. `rounded-button` (4 px) é para campos, blocos e esqueletos.
- Fontes: Fredoka (`font-sans`, até o peso 700: use `font-bold`, não
  `font-extrabold`) e Cousine 700 (`font-mono`, só no `CodeStrip`). `text-base` tem 17 px.
- Botão só com ícone: `shape: 'square'` em `Button`/`buttonClasses()`, com `aria-label` e um
  ícone de `src/lib/icons/` (ex.: `GearIcon`). Tem a mesma altura do botão comum.
- Botão com um detalhe da ação (ex.: "Jogar" e "Fácil"): `shape: 'stacked'`, com o texto seguido de
  uma `ButtonCaption`. Tem a altura do botão comum, também com a legenda vazia.
  - Indisponível, a legenda diz por quê (ex.: "Jogar online" e "Servidor offline"), e o texto da ação não
    muda. Use `aria-disabled`, e não `disabled`, para o motivo continuar alcançável pelo teclado.
- Botão em cabeçalho: `size: 'compact'` em `Button`/`buttonClasses()`, com 44 px de altura (o
  comum tem 52) e menos margem lateral.
- Barra de rolagem: `html` usa `scrollbar-gutter: stable`, que reserva o espaço dela em
  todas as páginas. Não compense a largura da barra com `100vw` ou padding.
- Mais conteúdo fora da tela: use `ScrollHint`, um por borda. O `top` vem antes de todo o conteúdo, e o
  `bottom`, dentro da barra `sticky` do rodapé. `targetRef` é o primeiro ou o último item. Ele cobre
  48 px do conteúdo: some essa altura ao `scroll-mt`/`scroll-mb` dos itens que recebem foco.
- Resultado de uma resposta: `FeedbackPanel`. A partir de `md` ele perde o fundo e fica no fluxo; com `band`,
  continua uma faixa colorida, para telas que ocupam a altura toda.
- Confirmação antes de descartar algo: use `ConfirmDialog` (`<dialog>` modal nativo), controlado
  por `open`. O foco começa em cancelar, e Esc cancela. Deixe-o montado e mude só `open`: é o
  fechamento que devolve o foco. O jsdom não tem `showModal`; `src/test-setup.ts` o simula.
- Explicação em etapas: use `StepsDialog`, também um `<dialog>` controlado por `open`. Abre sempre na
  primeira etapa e reserva a altura da maior. `illustration` é decorativa: o que ela mostra precisa
  estar em `description`.
- Opções de resposta: `OptionButton` (texto) e `ImageOptionButton` (imagem) dividem estados, cores
  e textos em `option-button/option-status.ts`. Selecionar e ligar é com `MatchTile`.
- Sigla sobre uma imagem: prop `imageTag` (`{ text, tooltip }`) de `FlagImage`, `ImageOptionButton` e
  `MatchTile`, desenhada pelo `ImageTag` (interno, não exportado). Fica no canto inferior direito, com
  fundo opaco, e não muda o tamanho da imagem. Diga o mesmo, por extenso, no `alt` ou no `label`.
  - A dica aparece ao passar o mouse, ao tocar e com o foco do teclado. Tocar na sigla não aciona o
    botão em volta. Dentro de um botão, use `insideButton`: sem ele, a sigla é um `<button>`.
- As três opções de resposta têm forma de bilhete, desenhada pelo `Ticket` (interno, não exportado) e por
  `src/styles/ticket.css`. Use-o só para respostas de um jogo; os demais botões são teclas.
  - O canhoto mostra o número do atalho e fica à esquerda (`tear="left"`) ou embaixo (`"bottom"`).
    Sem `shortcut`, `OptionButton` e `ImageOptionButton` não têm canhoto nem picote.
  - O canhoto se destaca em `selected-correct` e `selected-wrong` (opções) e em `selected` e `matched`
    (pares). Em `reveal-correct` e no par `wrong` ele fica preso. É só decoração: o estado também
    está na cor e no nome acessível.
  - As máscaras dos recortes ficam nas camadas `::before` e `::after`, nunca no `<button>`: nele,
    cortariam o contorno de foco.
  - As cores vêm de `--ticket-line`, `--ticket-fill` (sempre opaco) e `--ticket-width`.
  - Destacar usa `translate` e `rotate`, que não mudam o layout. O deslocamento cabe nos 8 px entre
    as opções e nos 16 px da margem em 320 px; `apps/web-e2e/src/ticket-options.spec.ts` confere.
- Nada pode mudar de tamanho com o estado: borda mais grossa é `inset-ring` (ou `--ticket-width`, no bilhete), e textos e ícones de
  resultado têm espaço reservado (ex.: `TextField`, `MatchTile`). O `hint` do `TextField` reserva a
  linha mesmo vazio (`''`); sem a prop, ela não existe.
- Seções recolhíveis: use `Disclosure`, não `<details>`. Ele já anima a altura por padrão
  (e muda na hora com movimento reduzido), tira o conteúdo fechado do foco e da leitura
  com `inert`, e só monta os filhos na primeira abertura; depois eles continuam montados.
  Com `scrollOnOpen`, a página rola até o título ficar no topo da tela ao abrir.

### Superfícies: capa e papel

- **Capa** é o fundo do site e muda com o tema. **Papel** é tudo dentro de
  `data-surface="paper"` (componente `Paper`) e é igual nos dois temas.
- O papel redefine os mesmos tokens `--color-*`. Por isso um componente usa `bg-surface`,
  `text-ink` ou `bg-brand-strong` e funciona nos dois lugares: não crie variantes nem props
  por superfície.
- Sobre o degradê do papel, `success-ink` e `danger-ink` precisam de fundo liso (`canvas`
  ou `*-soft`), porque as linhas da guilhoché reduzem o contraste.
- A folha (`Paper`) tem um contorno fino, e a capa clara é mais escura que o papel: sem os
  dois, a folha some no fundo do tema claro.
- Componentes decorativos, sempre `aria-hidden` e sem capturar cliques: `Guilloche` (linhas),
  `Stamp` (carimbo) e `CodeStrip` (faixa de código). O que eles informam precisa existir
  também em texto acessível.
- No Storybook, `parameters.surface` escolhe o fundo da story: `paper` (padrão, liso),
  `cover` (capa) ou `none` (telas e componentes que já trazem a própria superfície).

### Temas

- Dois temas: **escuro (padrão)**, em `@theme` no `theme.css`, e **claro**, em
  `:root[data-theme='light']`. Os dois declaram as mesmas cores, menos as que são só do
  papel; `src/styles/theme-contrast.spec.ts` confere isso e o contraste dos pares de texto
  na capa escura, na clara e no papel. Cores sempre em `#rrggbb`: o teste não lê outro formato.
- Use sempre os tokens, sem `dark:`. Cor fixa só quando não depende do tema:
  `text-white` sobre `success-strong`/`danger-strong` e **`bg-white` atrás de bandeiras**, porque algumas têm
  transparência (ex.: Nepal).
- O tema é o atributo `data-theme` de `<html>`; não funciona num elemento interno.
  `src/lib/theme/theme.ts` fica sem `'use client'`, porque o layout do app lê
  `themeInitScript` no servidor.
- No Storybook, troque o tema na barra de ferramentas. O axe só vê um tema por vez:
  rode os dois comandos de `test-storybook` abaixo.

## Acessibilidade

- Use o elemento nativo certo (`<button type="button">`, `<img alt>`), e
  `role`/`aria-*` quando não houver um (ex.: `role="progressbar"` com
  `aria-valuenow/min/max/valuetext`).
- Estado "não clicável" que precisa continuar focável: `aria-disabled="true"` e
  ignorar o clique, em vez de `disabled` (ex.: `OptionButton` após responder).
- Estado transmitido só por cor também vai em texto para leitores de tela
  (`sr-only`), como "(resposta correta)" no `OptionButton`.
- Imagens decorativas: `alt=""` ou `aria-hidden="true"`. Bandeiras de pergunta:
  `alt` genérico, que não revele a resposta.
- Animações sempre com `motion-safe:`; quando a animação passa informação, ofereça
  um equivalente estático em `motion-reduce:` (ex.: `motion-reduce:ring-4`).
- Foco visível: `focus-visible:outline-4 focus-visible:outline-brand`.

## Comandos

```bash
npx nx test ui              # testes unitários (jsdom)
npx nx storybook ui         # Storybook em http://localhost:6006 (inclui libs/games/*)
npx nx build-storybook ui   # build estático em libs/ui/storybook-static
npx nx test-storybook ui    # roda cada story no Chromium; violações de a11y falham
npm run test:storybook:light   # o mesmo, no tema claro
npx nx lint ui
```

O Storybook serve `apps/web/public/flags` em `/flags` e `apps/web/public/globe` em `/globe`, então as
stories podem usar `/flags/br.svg`.
