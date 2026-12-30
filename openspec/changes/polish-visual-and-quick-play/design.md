# Design

## Context

Motivação em `proposal.md`. Estado atual relevante:

- `libs/ui/src/styles/theme.css` estiliza `html` e é importado pelo app e pelo Storybook. Nada trata a barra de rolagem.
- "Escolher bandeiras" **não é um componente da biblioteca**: é um `<details>` escrito dentro de `FlagQuizSetup.tsx`. Ele contém até 241 `SelectableTile` com imagens `loading="lazy"`.
- `FlagQuizGame` tem as fases `loading` → `setup` → `playing`. A configuração é lida num `useEffect`, e só depois a tela sai do esqueleto. `saveConfig` só roda em "Começar".
- `GameCard.action` aceita `ReactNode`; o app passa um `<Link>` com `buttonClasses()`, que hoje só tem formato com `px-6`.
- `FlagQuizPage` é um Server Component estático que só pode passar props serializáveis.

## Goals / Non-Goals

**Goals:**
- Animação embutida no componente, sem prop para ligá-la.
- Páginas continuam estáticas e sem divergência de hidratação.
- Reaproveitar `FlagQuizGame` nas duas rotas.

**Non-Goals:**
- Salvar a configuração a cada mudança ou acrescentar um botão "Salvar".
- Acordeão (várias seções em que só uma fica aberta).
- Personalizar a aparência da barra de rolagem.
- Mudar as ações da tela de resultado: "Mudar configuração" continua na mesma página.

## Decisions

### 1. `scrollbar-gutter: stable` no `html`

Vai na regra `html` de `theme.css`. Reserva o espaço sem desenhar uma barra inativa, e não ocupa nada com barras sobrepostas.

- *`overflow-y: scroll`*: também evita o salto, mas mostra um trilho vazio em páginas curtas.
- *Compensar com `100vw` e padding*: frágil e depende da largura da barra.

O espaço recebe o fundo do `html` (`--color-surface`), igual ao da página nos dois temas. O `FeedbackPanel`, que é `fixed inset-x-0`, termina antes desse espaço, como já ocorre quando há barra.

### 2. Novo componente `Disclosure` em `libs/ui`

API: `title: ReactNode`, `children`, `defaultOpen = false`, `className?`. O componente guarda o próprio estado; não há uso controlado hoje. É um Client Component.

Estrutura: `<button type="button" aria-expanded aria-controls>` e, abaixo, um contêiner com `id`, `display: grid` e `grid-template-rows` entre `0fr` e `1fr`; o filho tem `min-h-0 overflow-hidden`. A transição (~250 ms, `ease-out`) usa `motion-safe:`. A seta `▾` gira na mesma duração.

- *`<details>` com `::details-content` e `interpolate-size`*: menos código, mas a animação de altura até `auto` não funciona em todos os navegadores, e o fechamento é justamente a parte que falha.
- *Medir a altura com JS*: exige observar mudanças de tamanho, e a busca altera a altura da lista aberta.

Com `<button>`, perde-se a abertura automática pela busca do navegador (Ctrl+F). É aceitável, porque a lista tem busca própria.

**Conteúdo fechado:** o contêiner recebe `inert` assim que a seção fecha, o que o tira do foco e da leitura sem esconder a animação. `visibility` entra na mesma transição, para o conteúdo ficar oculto só no fim.

**Montagem:** os filhos são montados na primeira abertura e continuam montados depois. Com `<details>` fechado o navegador não carrega as bandeiras; com `0fr` elas poderiam entrar no carregamento `lazy`. O contêiner já existe antes da abertura, então a transição de `0fr` para `1fr` também acontece na primeira vez.

### 3. Duas rotas, um componente

| Rota | `FlagQuizGame` |
| --- | --- |
| `/jogos/bandeiras` | `startAt="round"` |
| `/jogos/bandeiras/configurar` | `startAt="setup"` (padrão da prop) |

O efeito que lê a configuração decide a próxima fase: com `startAt="round"` e `canStart(pool.length)`, sorteia a rodada e vai para `playing`; senão, vai para `setup`. O início direto não grava nada. O padrão `setup` preserva os testes e stories existentes.

- *`?configurar=1`*: ler `searchParams` tornaria a página dinâmica, ou exigiria `Suspense` no cliente.
- *Configuração em `/jogos/bandeiras` e rodada em outra rota*: contraria a convenção `gameHref` = jogar.

"Começar" continua iniciando a rodada na mesma página, sem navegar. Recarregar em `/configurar` volta à configuração, como hoje.

A montagem do catálogo, hoje em `page.tsx`, passa para um módulo compartilhado ao lado das duas rotas.

### 4. Foco no início direto

O foco no título da pergunta vale também no início direto. A navegação do cartão para o jogo é feita no cliente, então levar o foco ao novo conteúdo é o esperado. O comentário em `FlagQuizGame` que afirma que a rodada sempre começa por um botão deve ser atualizado.

### 5. Cartão e botão quadrado

- `buttonClasses`/`Button` ganham `shape?: 'default' | 'square'`. `square` usa `size-12 shrink-0` e nenhum padding, na mesma altura mínima (48 px) de "Jogar". Trocar o padding por `className` dependeria da ordem das classes no CSS.
- `GearIcon` em `libs/ui/src/lib/icons/`, SVG decorativo como `CheckIcon`, exportado para o app usar.
- `GameEntry` ganha `configurable?: boolean`, e `gameSettingsHref(game)` monta `/jogos/<slug>/configurar`. Jogos sem essa opção mostram só "Jogar".
- O app passa os dois `<Link>` em `action`, num `flex gap-3`: "Jogar" ocupa o espaço restante (`flex-1`), e a engrenagem usa a variante `secondary` com `aria-label="Configurar <título>"`. `GameCard` não muda.

## Risks / Trade-offs

- [Chromium sem interface esconde as barras, e o teste da barra passaria sem testar nada] → teste com `ignoreDefaultArgs: ['--hide-scrollbars']`, que primeiro confere que a barra tem largura maior que zero; só no projeto desktop.
- [jsdom não calcula animação nem `inert`] → testes unitários conferem atributos; animação, foco e movimento reduzido são testados no Playwright.
- [`overflow-hidden` pode cortar o contorno de foco e a sombra dos blocos] → padding interno no conteúdo; conferir na story.
- [Animar 241 blocos pode engasgar em celulares] → conferir no Pixel 7 emulado com CPU reduzida; se engasgar, aplicar `content-visibility: auto` aos grupos por continente.
- [Quem guardou `/jogos/bandeiras` para configurar cai na rodada] → a engrenagem na página inicial e "Mudar configuração" no resultado levam à configuração.
- [Conflito com `customize-flag-quiz`, ainda em andamento nos mesmos arquivos] → concluir e arquivar aquela mudança antes de implementar esta.
