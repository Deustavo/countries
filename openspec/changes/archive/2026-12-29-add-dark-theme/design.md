# Design

## Context

Motivação em `proposal.md`. Estado atual relevante:

- As cores são tokens em `libs/ui/src/styles/theme.css` (`@theme static`), importado pelo app e pelo Storybook. Os componentes usam quase só utilitários de token (`bg-surface`, `text-ink`…), então trocar os valores muda quase tudo.
- As exceções que quebram no escuro são poucas:
  - `FeedbackPanel`: o círculo do ícone é `bg-white` e herda `*-ink`. Com o `success-ink` claro do tema escuro, o contraste cairia para 1,41:1.
  - `FlagImage` usa `bg-canvas`, e as miniaturas de `apps/web/src/app/page.tsx` não têm fundo. `np.svg` é transparente e tem contorno `#000063`, que sumiria no escuro.
- `text-white` sobre `*-strong` (botões) e o brilho `bg-white/30` da `ProgressBar` funcionam nos dois temas.
- As páginas são pré-renderizadas: o servidor não conhece a escolha do usuário.
- `reactStrictMode: true`. Em desenvolvimento, a remontagem do Strict Mode devolve `<html>` aos atributos do JSX e apaga o que um script tenha mudado (guia `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`). O e2e local roda no servidor de desenvolvimento.
- `apps/web` não tem testes unitários; `libs/ui` tem Vitest e stories com axe (`a11y.test: 'error'`).

## Goals / Non-Goals

**Goals:**
- Um só ponto de troca (atributo em `<html>`), sem classes `dark:` espalhadas pelos componentes.
- Escuro como resultado natural quando algo falha (sem JavaScript, sem armazenamento, valor inválido).
- Manter as páginas estáticas e sem erro de hidratação.

**Non-Goals:**
- Opção "seguir o sistema" ou mais de dois temas.
- Botão de tema dentro do jogo.
- Sincronizar o tema entre abas abertas ou entre dispositivos.
- Redesenhar o tema claro.

## Decisions

### 1. Tokens: escuro em `@theme`, claro como sobrescrita

`@theme static` passa a ter os valores escuros. Os valores claros atuais vão, sem alteração, para `:root[data-theme='light']` em `@layer theme`. O seletor é mais específico que o `:root` gerado pelo Tailwind. Cada bloco declara seu `color-scheme`, para barras de rolagem e controles nativos acompanharem.

- **Por quê:** sem atributo nenhum, o resultado é o escuro.
- **Alternativa:** variantes `dark:` em cada componente. Descartada: duplica classes e é fácil esquecer uma.
- O atributo precisa ficar em `<html>`: `html` recebe cor e fundo na camada base, e tokens compostos como `--shadow-press` são resolvidos em `:root`.

Paleta escura (contrastes calculados pela fórmula WCAG):

| Token | Valor | Contraste relevante |
| --- | --- | --- |
| `ink` | `#f1f5f9` | 15,4 em `surface`; 13,3 em `canvas` |
| `muted` | `#a9b8c2` | 8,3 em `surface`; 7,2 em `canvas` |
| `line` / `line-strong` | `#37464f` / `#4b5c66` | decorativos |
| `surface` / `canvas` | `#131f24` / `#1c2b32` | — |
| `brand-soft` / `brand-ink` | `#123a52` / `#8fd8ff` | 7,7 entre si |
| `success-soft` / `success-ink` | `#1f3d14` / `#a5ed6e` | 8,6 entre si; 12,0 em `surface` |
| `danger-soft` / `danger-ink` | `#4a1f24` / `#ffb3b3` | 8,2 entre si |
| `brand`, `success`, `danger` e seus `*-strong`, `*-shadow` | iguais ao claro | branco sobre `*-strong`: 4,7 / 5,2 / 5,6 |

A regra de pares do `AGENTS.md` (branco sobre `*-strong`, `*-ink` sobre `*-soft`) continua valendo nos dois temas.

### 2. Ajustes nos componentes

- `FeedbackPanel`: ícone passa de `bg-white` para `bg-surface`. No claro fica igual (`surface` é branco); no escuro, `*-ink` sobre `surface` tem pelo menos 9,9:1.
- `FlagImage`: de `bg-canvas` para `bg-white`. Aqui o branco é intencional, porque pertence à bandeira e não ao tema. No claro, a área transparente passa de `#f7f7f7` para branco, a única diferença visual nesse tema.
- Miniaturas da página inicial: acrescentar `bg-white`.

### 3. Lógica de tema em `libs/ui/src/lib/theme/theme.ts`

Módulo sem React e **sem `'use client'`**, porque o `layout.tsx` (Server Component) lê o texto do script:

```ts
type Theme = 'dark' | 'light';
const DEFAULT_THEME: Theme = 'dark';
const THEME_STORAGE_KEY = 'countries:theme';
parseTheme(raw: string | null): Theme        // desconhecido → DEFAULT_THEME
loadTheme(): Theme                           // try/catch → DEFAULT_THEME
getTheme(): Theme                            // lê o data-theme de <html>
applyTheme(theme: Theme): void               // muda <html> e avisa os inscritos
saveTheme(theme: Theme): void                // try/catch, nunca lança
subscribeTheme(callback: () => void): () => void
themeInitScript: string                      // montado com as constantes acima
```

- **Por que em `libs/ui`:** tema é parte do design system, não regra de jogo, e ali há testes unitários. Não usa `next/*` nem outra lib.
- O atributo em `<html>` é a fonte de verdade na página; o `localStorage` só guarda a escolha. Assim a troca funciona com o armazenamento bloqueado.
- A chave segue o padrão `countries:…` de `customize-flag-quiz`.

### 4. Tema aplicado antes da primeira pintura

`layout.tsx` renderiza `<html lang="pt-BR" data-theme="dark" suppressHydrationWarning>` e, no `<head>`, um `<script>` inline com `themeInitScript`, que troca o atributo quando há `light` guardado. É o padrão do guia do Next citado acima.

- **Alternativa — cookie lido no servidor:** tornaria todas as páginas dinâmicas. Descartada.
- **Alternativa — `useEffect`:** pisca o tema errado. Descartada.
- **Alternativa — `next-themes`:** dependência nova para poucas linhas. Descartada.

### 5. `ThemeToggle` (lib) e `src/theme.tsx` (app)

- `ThemeToggle` em `libs/ui` é controlado (`dark`, `onChange(dark)`, `label = 'Tema escuro'`): `<button type="button" role="switch" aria-checked>` de 44 px, com ícone SVG de meio círculo.
- O ícone é o **mesmo nos dois estados**. O servidor não sabe o tema guardado, e um ícone sol/lua apareceria trocado até a hidratação. O estado visual é o próprio tema da página; leitores de tela usam `aria-checked`.
- `apps/web/src/theme.tsx` (`'use client'`) exporta:
  - `ThemeSwitcher`: liga o `ThemeToggle` ao tema com `useSyncExternalStore(subscribeTheme, getTheme, () => DEFAULT_THEME)`, o que evita divergência na hidratação. Ao acionar, chama `applyTheme` e `saveTheme`. Fica à direita no cabeçalho da página inicial.
  - `ThemeSync`: não renderiza nada; num `useLayoutEffect`, reaplica `loadTheme()`. Fica no `layout.tsx`, para corrigir a remontagem do Strict Mode em todas as rotas. Em produção não muda nada.
- **Por que não no jogo:** o cabeçalho da rodada é compacto e pertence a `flag-quiz`, que `customize-flag-quiz` está alterando.

### 6. Storybook e testes

- `preview.ts` ganha o global `theme` (barra de ferramentas: Escuro/Claro) e um decorator que aplica o atributo em `<html>` a cada story. O valor inicial vem de `import.meta.env.VITE_STORYBOOK_THEME`, com `dark` como padrão.
- `test-storybook` passa a verificar o escuro. Um atalho novo, `npm run test:storybook:light`, roda `VITE_STORYBOOK_THEME=light nx test-storybook ui --skip-nx-cache`. Sem `--skip-nx-cache`, o Nx poderia devolver o resultado do escuro, pois a variável não entra na chave do cache.
- `theme-contrast.spec.ts` lê `theme.css` e confere os pares de texto/fundo dos dois temas (≥ 4,5:1), e que os dois declaram as mesmas cores.
- O e2e cobre padrão, troca, memória, jogo e armazenamento bloqueado. "Sem piscar" é testado bloqueando os arquivos JavaScript do Next: com `light` guardado, a página já deve estar clara só com o script inline.

## Risks / Trade-offs

- **[Usuários atuais veem o site mudar para escuro]** → É o pedido; o botão no cabeçalho devolve o claro.
- **[Script inline e CSP]** Uma CSP futura sem `'unsafe-inline'` bloquearia o script. → Hoje não há CSP; ao criar uma, usar nonce ou hash. Se bloqueado, `ThemeSync` ainda aplica o tema, com um piscar.
- **[Novo componente com cor fixa]** → Regra no `AGENTS.md` de `libs/ui` e stories verificadas nos dois temas.
- **[Bandeiras escuras sobre fundo escuro]** → A borda `border-line` existente delimita a imagem; conferir na revisão visual.
- **[Dois ciclos de `test-storybook`]** → Dobra o tempo dessa verificação; aceito, porque o axe só enxerga um tema por vez.

## Migration Plan

Mudança só de cliente, publicada de uma vez. Rollback: reverter o commit; o valor em `countries:theme` fica órfão e é inofensivo.
