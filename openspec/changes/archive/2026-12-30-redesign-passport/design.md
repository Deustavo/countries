# Design

## Context

Motivação em `proposal.md`; divisão do trabalho entre agentes em `orchestration.md`. Estado atual relevante:

- As cores são tokens semânticos em `libs/ui/src/styles/theme.css`: `@theme static` (escuro) e `:root[data-theme='light']`. `theme-contrast.spec.ts` lê os blocos por regex e **só reconhece hexadecimais de 6 dígitos**.
- Os componentes usam `shadow-press*` (botão "3D") e `text-white` sobre `*-strong`.
- `FeedbackPanel` é `fixed` no rodapé, com espaço reservado. Um e2e mede quadro a quadro que nada se desloca.
- `RoundState.answers` já guarda `correct` por pergunta: carimbo e progresso não exigem mudar a lógica pura.
- O site não tem página dupla nem superfícies com cores próprias dentro do mesmo tema.

Referência visual: `design/direcoes.html#05/<tela>`, com `home`, `setup`, `play`, `ok`, `bad` e `result`. O arquivo tem 878 KB por causa de fontes em base64: não leia inteiro. O CSS da direção está nas linhas 130–144 e no fim da 209; o HTML (`deco`, `prog`, `play`, `home`, `setup`, `result`) e o desenho das linhas (`rosette`), nas linhas 230–264. O CSS comum às direções está nas linhas 2–64, misturado às fontes (a linha 1 tem 800 KB): filtre com `grep -v '^@font-face'`.

## Goals / Non-Goals

**Goals:**
- Os mesmos componentes funcionam na capa e no papel, sem variantes por superfície.
- `libs/ui` continua genérica: nenhum componente sabe o que é passaporte, país ou rodada.
- Contratos fixados antes do trabalho paralelo.

**Non-Goals:**
- Copiar o HTML e o CSS do protótipo. Ele define a aparência; estrutura e acessibilidade seguem o projeto.
- Mudar `round.ts`, `round-state.ts`, `config.ts` ou `config-storage.ts`.
- Ter um papel escuro.

## Decisions

### 1. Superfícies: o papel redefine os tokens semânticos

`[data-surface='paper']` redefine as mesmas variáveis `--color-*` do tema. `bg-surface`, `text-ink` e `bg-brand-strong` passam a valer o tom certo conforme o lugar: dourado na capa, azul-marinho no papel.

| Token           | Capa escura (`@theme`) | Capa clara (`light`) | Papel (os dois temas) |
| --------------- | ---------------------- | -------------------- | --------------------- |
| `ink`           | `#ecd9a6`              | `#23304f`            | `#23304f`             |
| `muted`         | `#cbbd95`              | `#475172`            | `#475172`             |
| `line`          | `#5d6076`              | `#b9c0cf`            | `#a9afbd`             |
| `line-strong`   | `#a99d7e`              | `#6b7590`            | `#6b7590`             |
| `surface`       | `#202c4c`              | `#e9edf4`            | `#f7ebe6`             |
| `canvas`        | `#1a2440`              | `#ffffff`            | `#ffffff`             |
| `brand`         | `#ecd9a6`              | `#23304f`            | `#23304f`             |
| `brand-strong`  | `#ecd9a6`              | `#23304f`            | `#23304f`             |
| `on-brand`      | `#202c4c`              | `#ffffff`            | `#ffffff`             |
| `brand-soft`    | `#35405f`              | `#d5dcea`            | `#d5dcea`             |
| `brand-ink`     | `#f5e8c4`              | `#23304f`            | `#23304f`             |
| `success`       | `#5fb596`              | `#1f6a52`            | `#1f6a52`             |
| `success-strong`| `#1f6a52`              | `#1f6a52`            | `#1f6a52`             |
| `success-soft`  | `#1c3f3d`              | `#f3faf6`            | `#f3faf6`             |
| `success-ink`   | `#a6dcc6`              | `#1f6a52`            | `#1f6a52`             |
| `danger`        | `#e0768c`              | `#a92b45`            | `#a92b45`             |
| `danger-strong` | `#a92b45`              | `#a92b45`            | `#a92b45`             |
| `danger-soft`   | `#4a2440`              | `#fdf4f6`            | `#fdf4f6`             |
| `danger-ink`    | `#f6b9c5`              | `#a92b45`            | `#a92b45`             |

Tokens só do papel: `paper-a` `#e3efe9`, `paper-b` `#f7ebe6`, `paper-c` `#e4e9f4` (degradê), `guilloche-a` `#5a9c8a` e `guilloche-b` `#c07087`. Ficam também no `@theme`, com os mesmos valores, para gerar utilitários; não são redeclarados no claro.

Os 12 pares de texto foram calculados nas três colunas, e os quatro textos principais, em cada parada do degradê: o menor contraste é 5.3:1. Três regras decorrem disso:

- Sobre `brand-strong`, o texto é `on-brand`, nunca `text-white`: branco sobre dourado é ilegível.
- Onde uma linha da guilhoché (opacidade máxima de 0.33) passa atrás do texto, `muted` cai para cerca de 4.6:1. Textos em `success-ink` e `danger-ink` precisam de fundo liso (`canvas` ou `*-soft`).
- `data-surface='paper'` também define `color: var(--color-ink)`: o `color` do `html` é herdado já calculado e não acompanha os tokens novos.

`theme-contrast.spec.ts` passa a ler também o bloco do papel. A comparação de nomes entre escuro e claro ignora os tokens só do papel. O axe não calcula contraste sobre degradê, então esse teste é a garantia.

- *Uma prop `surface` em cada componente*: duplicaria todas as classes.
- *Só dois temas, com o jogo sempre claro*: o botão de tema não mudaria nada no jogo.

### 2. Tema escuro = direção 05; tema claro = mesma ideia com capa clara

A direção tem uma aparência só. Ela vira o padrão, sem mudar a spec "Tema escuro como padrão". O papel não muda entre temas porque é o objeto central da direção.

### 3. Sombras 3D removidas

Saem todos os tokens `shadow-press*`, `*-shadow` e as classes `active:translate-y-1`. Botão pressionado usa `brightness`. Raios: `--radius-button: 4px`, `--radius-card: 1rem`. `--animate-stamp` entra; `slide-up` fica só para o painel do celular.

### 4. Contratos de `libs/ui`

Criados pela fundação como esqueletos tipados e já exportados. Depois disso, só o coordenador muda `src/index.ts` ou uma assinatura.

```ts
/** Folha com data-surface="paper", degradê, guilhoché e cantos. `spread` mostra a dobra a partir de md. */
type PaperProps = ComponentPropsWithRef<'div'> & { spread?: boolean };

/** Linhas decorativas. `crest`: uma rosácea na cor do texto. `page`: duas, nas cores do papel. */
type GuillocheProps = { variant: 'crest' | 'page'; className?: string };

/** Carimbo inclinado, sempre aria-hidden. Quem usa posiciona por className. */
type StampProps = { tone: 'success' | 'danger'; title: string; detail?: string; className?: string };

/** Faixa monoespaçada aria-hidden: maiúsculas, sem acentos, espaços viram "<", completada até a borda. */
type CodeStripProps = { text: string; className?: string };

/** Novo em ProgressBar. Com `results` e max ≤ 10, mostra uma marca por item; senão, a barra. */
results?: readonly boolean[];

/** Também novo em ProgressBar: índice do item atual (padrão `value`). Durante o feedback, evita destacar a pergunta seguinte. */
current?: number;

/** Ícone novo, no padrão de GearIcon; substitui o "×" em texto. */
CloseIcon
```

As demais assinaturas não mudam. Restrições que os testes atuais impõem:

- `ProgressBar`: um único `role="progressbar"`, com os mesmos `aria-*`. As marcas são `<span>`, não `<li>`: um e2e conta `listitem` no resultado.
- `OptionButton`: "certa" e "sua resposta" são `aria-hidden`; o texto `sr-only` atual continua dando o nome acessível. As classes `bg-success-soft` e `bg-danger-soft` continuam.
- `ResultSummary`: "N de M acertos" continua em um único elemento, com o número grande dentro dele, e o título (`resultHeadline`) não muda.
- `Paper`: não usa `overflow-hidden` na raiz, o que quebraria o rodapé `sticky` da configuração. Só a camada decorativa é cortada.
- `main` continua tendo uma única `<img>` na pergunta.

### 5. Guilhoché calculada, em SVG inline

Função pura com a fórmula de `rosette`, 9 curvas e 120 passos (o protótipo usa 240): cerca de 12 KB, ou 5 KB com gzip. A variante `page` desenha a rosácea uma vez e a repete com `<use>`, mudando a cor por `currentColor`. Coordenadas com 1 casa decimal evitam diferença entre servidor e navegador.

- *Arquivo em `public/`*: `libs/ui` dependeria de um arquivo do app, e a cor não seguiria os tokens.

### 6. Feedback: no fluxo no desktop, fixo no celular

A partir de `md`, `FeedbackPanel` ocupa um espaço reservado na página direita. Abaixo de `md`, continua `fixed` no rodapé, com fundo liso e espaço reservado. No protótipo, "Continuar" fica abaixo da dobra em celulares; não copiamos isso.

O carimbo é `absolute` sobre a bandeira e não pode ultrapassar o papel, para não criar rolagem horizontal.

### 7. Ordem no DOM

Na pergunta, a ordem continua título → bandeira → opções; a posição visual vem do grid. Só elementos sem foco trocam de lugar, então a ordem de tabulação não muda.

### 8. Fontes

`@fontsource-variable/archivo-narrow` (texto) e `@fontsource/cousine`, só peso 700 (faixa de código), importadas em `global.css` e `storybook.css`. Archivo Narrow vai até o peso 700: `font-extrabold` e `font-black` viram `font-bold`. Caixa-alta e `tracking-wide` saem dos botões. Por ser estreita, o texto base sobe para 18 px.

## Risks / Trade-offs

- [Agentes mudam o mesmo arquivo] → Posse exclusiva por arquivo e contratos fixos (`orchestration.md`).
- [Classe removida falha em silêncio: o Tailwind só deixa de gerá-la] → Busca por `shadow-press`, `text-white`, `font-extrabold` e `font-black` em cada portão.
- [Nomes longos, como "São Vicente e Granadinas", estouram o carimbo] → Largura máxima com quebra de linha, e story com o maior nome do catálogo.
- [Papel claro no tema escuro incomoda à noite] → Aceito por fidelidade à direção. Um papel mais escuro exigiria só um novo bloco de tokens.
- [Tela intermediária sem polimento após a fundação] → O trabalho fica em um branch e só é integrado no fim.
- [Página dupla apertada entre 768 e 1024 px] → Margens internas menores nessa faixa; a revisão visual cobre 768 px.

## Migration Plan

Sem migração de dados: `countries:theme` e `countries:flag-quiz:config` não mudam. Para desfazer, reverta o branch.
