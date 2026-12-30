# Tasks

## 1. Fonte

- [x] 1.1 Trocar `@fontsource-variable/archivo-narrow` por `@fontsource-variable/fredoka` no `package.json`, em `global.css`, em `storybook.css` e em `--font-sans`; atualizar `README.md`, `libs/ui/AGENTS.md` e `apps/web/AGENTS.md`; verificar que `git grep -i archivo -- . ':!design' ':!openspec'` não encontra nada
- [x] 1.2 Ajustar o texto base, os tamanhos das opções e a largura reservada ao resultado para a Fredoka; verificar com `npx nx e2e web-e2e`, incluindo os casos de 320 × 568
- [x] 1.3 Cobrir em `apps/web-e2e` que os textos usam Fredoka e que nenhuma fonte vem de outro domínio; verificar que o teste passa

## 2. Botões em tecla

- [x] 2.1 Criar `--radius-key` e os tokens `brand-edge`, `success-edge` e `danger-edge` no escuro, no claro e no papel, com story em `Tokens`; verificar com `theme-contrast.spec.ts` ampliado para eles
- [x] 2.2 Aplicar a tecla em `buttonClasses()` (todas as variantes, formatos e tamanhos), com stories e testes do estado indisponível; verificar com `npx nx test ui`
- [x] 2.3 Aplicar a tecla em `ToggleChip` e `SegmentedControl`, afundados quando marcados; verificar com `npx nx test ui` e as stories de cada estado
- [x] 2.4 Conferir a base em todos os usos (cartão, configuração, "Escrever o nome", feedback, resultado e janela de confirmação) e ajustar espaços; verificar com capturas em 320, 412 e 1280 px, nos dois temas
- [x] 2.5 Cobrir em `apps/web-e2e` o clique nos limites superior e inferior do botão e os vizinhos parados ao pressionar; verificar que o teste passa
- [x] 2.6 Trocar no `libs/ui/AGENTS.md` a regra "botões são planos" pelas regras da tecla; verificar que ele cita `--radius-key` e os tokens de base

## 3. Opções em bilhete

- [x] 3.1 Criar o `Ticket` interno, com picote à esquerda ou embaixo e canhoto preso ou destacado, e testes; verificar com `npx nx test ui`
- [x] 3.2 Usar o `Ticket` em `OptionButton` e `ImageOptionButton`, destacando o canhoto só nos estados `selected-*`; verificar com testes por estado e uma story para cada um, incluindo nome em duas linhas e opção sem atalho
- [x] 3.3 Usar o `Ticket` em `MatchTile`, destacando em `selected` e `matched`; verificar com testes e stories por estado
- [x] 3.4 Ajustar o esqueleto de carregamento e os espaços entre as opções em `libs/games/flag-quiz`; verificar com `npx nx test flag-quiz`
- [x] 3.5 Cobrir em `apps/web-e2e` o canhoto ao acertar, errar, continuar e ligar pares, com movimento reduzido e em 320 px (canhoto inteiro, sem cobrir outra opção nem criar rolagem); verificar que os testes passam junto com os de "nada se move"
- [x] 3.6 Documentar o bilhete no `libs/ui/AGENTS.md`: quando usar, estados que destacam o canhoto e a máscara fora do botão; verificar que a seção de opções de resposta o descreve

## 4. Verificação final

- [x] 4.1 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate ticket-options-key-buttons-fredoka --strict`; verificar que tudo passa
