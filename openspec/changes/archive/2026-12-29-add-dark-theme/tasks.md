# Tasks

## 1. Tokens e componentes existentes (`libs/ui`)

- [x] 1.1 Em `src/styles/theme.css`, pôr a paleta escura do `design.md` em `@theme static`, mover os valores claros atuais para `:root[data-theme='light']` em `@layer theme` e declarar `color-scheme` em cada tema; criar `src/styles/theme-contrast.spec.ts` (pares texto/fundo ≥ 4,5:1 nos dois temas e mesmas cores declaradas em ambos); verificar com `npx nx test ui`
- [x] 1.2 Trocar `bg-white` por `bg-surface` no ícone do `FeedbackPanel` e `bg-canvas` por `bg-white` no `FlagImage`, com uma story `ComTransparencia` (`/flags/np.svg`); verificar com `npx nx test ui` e, no Storybook, que o ícone e o contorno da bandeira do Nepal são visíveis no escuro

## 2. Lógica e controle de tema (`libs/ui`)

- [x] 2.1 Criar `src/lib/theme/theme.ts` (API do `design.md`, sem `'use client'`) com `theme.spec.ts` cobrindo: valor ausente e inválido → escuro; ida e volta de `light`; `getItem`/`setItem` que lançam; `applyTheme` muda `<html>` e avisa inscritos; `themeInitScript` executado com `light`, sem valor, com valor inválido e com armazenamento que lança; exportar em `src/index.ts`; verificar com `npx nx test ui`
- [x] 2.2 Criar `ThemeToggle` com spec (papel `switch`, nome "Tema escuro", `aria-checked`, `onChange` por clique, Espaço e Enter) e stories `Ligado` e `Desligado`; exportar em `src/index.ts`; verificar com `npx nx test ui` e `npx nx lint ui`

## 3. Storybook nos dois temas (`libs/ui`)

- [x] 3.1 Em `.storybook/preview.ts`, adicionar o global `theme` com seletor na barra, o decorator que aplica o tema em `<html>` a cada story e o valor inicial por `VITE_STORYBOOK_THEME` (padrão `dark`); verificar com `npx nx storybook ui` que abre no escuro e alterna
- [x] 3.2 Adicionar `test:storybook:light` ao `package.json` da raiz; verificar que `npx nx test-storybook ui` e `npm run test:storybook:light` passam sem violações de a11y e que cada um roda mesmo no seu tema
- [x] 3.3 Atualizar `libs/ui/AGENTS.md` (dois temas, cor fixa só quando não depende do tema, `bg-white` atrás de bandeiras, `theme/` na estrutura, comando do claro), a definição de pronto e os comandos do `AGENTS.md` da raiz e a tabela de comandos do `README.md`; verificar que os comandos citados rodam como escritos

## 4. App (`apps/web`) e e2e

- [x] 4.1 Criar `src/theme.tsx` com `ThemeSwitcher` e `ThemeSync`; em `src/app/layout.tsx`, adicionar `data-theme`, `suppressHydrationWarning`, o script inline no `<head>` e `ThemeSync`; verificar com `npx nx build web` que `/` e `/jogos/bandeiras` continuam estáticas
- [x] 4.2 Em `src/app/page.tsx`, pôr `ThemeSwitcher` à direita no cabeçalho e `bg-white` nas miniaturas das bandeiras; verificar com `npx nx lint web` e, no navegador, em largura de celular e desktop
- [x] 4.3 Criar `apps/web-e2e/src/theme.spec.ts`: escuro na primeira visita com `colorScheme: 'light'`; valor inválido → escuro; troca nos dois sentidos com `aria-checked` e cor de fundo; troca pelo teclado; claro mantido após recarregar e no jogo; armazenamento bloqueado não quebra a troca; claro guardado aplicado com os arquivos JavaScript bloqueados; nenhum erro de hidratação no console; verificar com `npx nx e2e web-e2e`
- [x] 4.4 Atualizar `apps/web/AGENTS.md` (tema inicial no `layout.tsx`, `src/theme.tsx`, chave `countries:theme`); verificar que os nomes citados existem no código

## 5. Verificação final

- [x] 5.1 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui` e `npm run test:storybook:light`; verificar que todos passam
- [x] 5.2 Conferir no navegador, nos dois temas, a página inicial, a pergunta, o feedback de acerto e de erro e o resultado, inclusive bandeiras escuras e a do Nepal; verificar que o claro está igual ao de antes, salvo o branco atrás das bandeiras
- [x] 5.3 Se `customize-flag-quiz` já estiver aplicada, conferir seus componentes e a tela de configuração nos dois temas; verificar que não há cor fixa fora da regra e que as bandeiras têm fundo branco
- [x] 5.4 Verificar que `openspec validate add-dark-theme --strict` passa com todas as tarefas marcadas

## Workflow follow-up

- Arquivar `add-dark-theme` (skill `openspec-archive-change`) depois da revisão.
