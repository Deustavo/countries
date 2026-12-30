# Proposal

## Why

O site só tem o tema claro, com fundo branco em todas as telas, o que cansa a vista em ambientes escuros. Queremos um tema escuro como visual padrão do projeto, sem tirar o claro de quem o prefere.

## What Changes

- Novo **tema escuro**, aplicado a todas as telas (página inicial, jogo e resultado) e a todos os componentes do design system.
- O site **inicia no tema escuro** para quem nunca escolheu um tema, mesmo que o sistema operacional esteja no modo claro. É uma mudança visível para quem já usa o site.
- O tema claro atual continua disponível, com as mesmas cores, por um **botão "Tema escuro" no cabeçalho da página inicial**, que liga e desliga.
- A escolha é **lembrada no navegador** e aplicada antes de a página aparecer, sem piscar o outro tema.
- As bandeiras passam a ter **fundo branco próprio**, para que as que têm transparência (ex.: Nepal) continuem fiéis no escuro.
- O Storybook também abre no escuro e ganha um seletor de tema.

### Premissas

O pedido foi "criar o tema escuro e ele iniciar como padrão". Interpretamos assim:

- "iniciar como padrão" significa que o usuário pode trocar de tema; por isso o claro é mantido e há um botão;
- o padrão é sempre o escuro, sem seguir a preferência do sistema operacional;
- o botão fica só na página inicial; o jogo segue o tema escolhido.

## Capabilities

### New Capabilities
- `site-theme`: temas claro e escuro do site — tema padrão, troca pelo usuário, memória da escolha, aplicação sem piscar e legibilidade nos dois temas.

### Modified Capabilities

Nenhuma. Os requisitos de `games-hub`, `flag-quiz` e `flag-catalog` não mudam.

## Impact

- `libs/ui`: cores do escuro em `theme.css`; lógica de tema e componente `ThemeToggle`; ajustes em `FeedbackPanel` e `FlagImage`; configuração do Storybook; `AGENTS.md`.
- `apps/web`: `layout.tsx` (tema inicial), `page.tsx` (botão e miniaturas das bandeiras), novo `src/theme.tsx`; `AGENTS.md`.
- `apps/web-e2e`: novo `theme.spec.ts`.
- `package.json`: atalho para testar as stories no tema claro. Sem dependências novas.
- **Relação com `customize-flag-quiz`** (em andamento): as mudanças são independentes e podem ser aplicadas em qualquer ordem. As duas mexem em `libs/ui/src/index.ts` e em `AGENTS.md`; a que vier depois verifica os componentes da outra nos dois temas.
