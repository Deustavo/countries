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
  styles/theme.css             # tokens Tailwind v4 (cores da capa e do papel, fontes, raio, animações)
  lib/
    cx.ts                      # junta classes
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
  precisa caber na tela sem rolar. Está definido em `theme.css`.
- Bandeira com cantos bem arredondados: máscara por cima, como em `FlagImage`. Cortar a
  imagem com `border-radius` deixa vazar a cor de baixo do SVG (ex.: Gibraltar).
- Checkbox oculto num bloco grande: `absolute inset-0 opacity-0`, e não `sr-only`, para o
  navegador rolar até o bloco inteiro ao focar (ex.: `SelectableTile`).
- Botões são planos, sem sombra nem deslocamento; pressionado usa `brightness`.
- Fontes: Archivo Narrow (`font-sans`, até o peso 700: use `font-bold`, não
  `font-extrabold`) e Cousine 700 (`font-mono`, só no `CodeStrip`). `text-base` tem 18 px.
- Botão só com ícone: `shape: 'square'` em `Button`/`buttonClasses()`, com `aria-label` e um
  ícone de `src/lib/icons/` (ex.: `GearIcon`). Tem a mesma altura do botão comum.
- Botão com um detalhe da ação (ex.: "Jogar" e "Fácil"): `shape: 'stacked'`, com o texto seguido de
  uma `ButtonCaption`. Tem a altura do botão comum, também com a legenda vazia.
- Botão em cabeçalho: `size: 'compact'` em `Button`/`buttonClasses()`, com 44 px de altura (o
  comum tem 52) e menos margem lateral.
- Barra de rolagem: `html` usa `scrollbar-gutter: stable`, que reserva o espaço dela em
  todas as páginas. Não compense a largura da barra com `100vw` ou padding.
- Confirmação antes de descartar algo: use `ConfirmDialog` (`<dialog>` modal nativo), controlado
  por `open`. O foco começa em cancelar, e Esc cancela. Deixe-o montado e mude só `open`: é o
  fechamento que devolve o foco. O jsdom não tem `showModal`; `src/test-setup.ts` o simula.
- Opções de resposta: `OptionButton` (texto) e `ImageOptionButton` (imagem) dividem estados, cores
  e textos em `option-button/option-status.ts`. Selecionar e ligar é com `MatchTile`.
- Nada pode mudar de tamanho com o estado: borda mais grossa é `inset-ring`, e textos e ícones de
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

O Storybook serve `apps/web/public/flags` em `/flags`, então as stories podem usar
`/flags/br.svg`.
