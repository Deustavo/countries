# Proposal

## Why

Três incômodos no uso do site: o conteúdo pula para o lado quando a barra de rolagem aparece, a lista "Escolher bandeiras" abre e fecha de forma brusca, e quem já configurou o jogo precisa passar pela tela de configuração toda vez que quer jogar.

## What Changes

- **Espaço da barra de rolagem sempre reservado**: o espaço à direita da tela existe em todas as páginas, com ou sem rolagem. Quando a barra aparece ou some, nada se move.
- **Abrir e fechar com animação**: a seção "Escolher bandeiras" passa a usar um novo componente recolhível de `libs/ui`, que anima a abertura e o fechamento por padrão, sem configuração de quem usa. Com movimento reduzido no sistema, a mudança é imediata.
- **Dois botões no cartão "Bandeiras"** da página inicial, lado a lado:
  - **"Jogar"** começa direto uma rodada com a última configuração salva (ou com a padrão, se não houver nenhuma);
  - **botão quadrado só com uma engrenagem**, que abre a tela de configuração.
- A tela de configuração ganha endereço próprio, `/jogos/bandeiras/configurar`. **BREAKING**: `/jogos/bandeiras` deixa de abrir na configuração e passa a começar a rodada.

Continua igual: a configuração é salva ao acionar "Começar". Sair da configuração pelo "×" não salva as mudanças.

## Capabilities

### New Capabilities
- `site-layout`: estabilidade do layout das páginas, a começar pelo espaço reservado para a barra de rolagem.
- `disclosure`: comportamento padrão das seções recolhíveis do site (animação, movimento reduzido, teclado e leitor de tela).

### Modified Capabilities
- `games-hub`: o cartão "Bandeiras" passa a ter "Jogar", que começa a rodada direto, e o botão de configuração.
- `flag-quiz-setup`: a configuração deixa de ser obrigatória antes de cada rodada, passa a ter endereço próprio, e a rodada pode começar direto com a última configuração salva.

> `flag-quiz-setup` e a versão atual de "Navegação para o jogo" ainda estão no delta de `customize-flag-quiz`, em andamento. Ela deve ser concluída e arquivada antes desta mudança ser implementada.

## Impact

- `libs/ui`: `theme.css` (espaço da barra), componente `Disclosure`, ícone de engrenagem e formato quadrado em `buttonClasses`/`Button`, com stories, testes e `AGENTS.md`.
- `libs/games/flag-quiz`: `FlagQuizSetup` usa `Disclosure`; `FlagQuizGame` pode começar direto na rodada; testes, stories e `AGENTS.md`.
- `apps/web`: cartão da página inicial, registro em `games.ts`, rota nova `/jogos/bandeiras/configurar` e `AGENTS.md`.
- `apps/web-e2e`: testes que entram por `/jogos/bandeiras` e esperam a configuração mudam de endereço; testes novos para os três ajustes.
- Sem dependências novas. O formato do que é guardado no navegador não muda.
