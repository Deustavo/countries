# Tasks

Cada grupo tem um agente dono. Ordem, posse de arquivos, regras e portões em `orchestration.md`.

## 1. Onda 0 — Agente A: fundação

- [x] 1.1 (coordenador) Criar um branch, confirmar que `lint`, `test` e `build` passam antes de mudar algo e capturar as 6 telas de `design/direcoes.html#05/<tela>` em 1280×800 e 390×844, fora do repositório; verificar que existem 12 imagens
- [x] 1.2 Trocar Nunito por `@fontsource-variable/archivo-narrow` e `@fontsource/cousine` em `package.json`, `global.css` e `storybook.css` (decisão 8); verificar que `grep -ri nunito libs apps/web/src package.json` só encontra os `AGENTS.md`
- [x] 1.3 Reescrever os tokens de `theme.css` com a tabela da decisão 1, acrescentar `[data-surface='paper']`, `--font-mono` e `--animate-stamp`, e remover `shadow-press*` e `*-shadow` (decisão 3); verificar com 1.4
- [x] 1.4 Ampliar `theme-contrast.spec.ts`: bloco do papel, par `on-brand`/`brand-strong` no lugar de `white`/`brand-strong` e textos contra `paper-a`, `paper-b` e `paper-c`; verificar com `npx nx test ui` e conferindo que uma cor ruim faz o teste falhar
- [x] 1.5 Acrescentar ao Storybook um decorator com o parâmetro `surface` (`paper` por padrão, `cover` ou `none`) e atualizar `Tokens.stories.tsx` para mostrar as cores nas duas superfícies; verificar com `npx nx build-storybook ui`
- [x] 1.6 Criar os esqueletos tipados de `Paper`, `Guilloche`, `Stamp`, `CodeStrip` e `CloseIcon`, acrescentar `results` ao tipo de `ProgressBar` e exportar tudo em `index.ts` (decisão 4); verificar com o portão 0

## 2. Onda 1 — Agente B: papel

- [x] 2.1 Implementar `Guilloche` (decisão 5), com a função dos caminhos separada e testada: mesma saída a cada chamada, 9 curvas e menos de 15 KB; stories `Brasao` e `Pagina`; verificar com `npx nx test ui`
- [x] 2.2 Implementar `Paper`: degradê, linhas ao fundo sem capturar cliques, `spread` com dobra só a partir de `md`; testar `data-surface`, repasse de props e ausência de `overflow-hidden` na raiz; stories `Simples` e `Dupla`; verificar com `npx nx test ui`
- [x] 2.3 Implementar `Stamp`: borda dupla, inclinado, fundo quase opaco, `motion-safe:animate-stamp`; testar `aria-hidden` e os dois tons; stories dos dois tons e do maior nome do catálogo; verificar com `npx nx test ui`
- [x] 2.4 Implementar `CodeStrip`; testar `aria-hidden`, acentos, espaços e preenchimento; stories com texto curto e em 320 px; verificar com `npx nx test ui`

## 3. Onda 1 — Agente C: controles

- [x] 3.1 Refazer `Button`: plano, `on-brand`, sem caixa-alta, mantendo variantes, formatos e altura igual entre `default` e `square`; stories na capa e no papel; verificar com `npx nx test ui`
- [x] 3.2 Refazer `ToggleChip` e `SegmentedControl`: cantos retos, marcado em `brand-strong`/`on-brand`; o marcado continua distinguível sem cor (visto no chip, rádio nativo no controle); verificar com `npx nx test ui`
- [x] 3.3 Refazer `Switch` (trilho e botão retangulares), `SearchField`, `SelectableTile` e `Disclosure`, mantendo animação, `inert` e montagem tardia; verificar com `npx nx test ui`
- [x] 3.4 Ajustar `ThemeToggle` à capa e implementar `CloseIcon` no padrão de `GearIcon`, com teste; verificar com `npx nx test ui`

## 4. Onda 1 — Agente D: jogo e cartões

- [x] 4.1 Refazer `OptionButton`: borda fina, número separado por linha, textos visíveis "certa" e "sua resposta" com `aria-hidden`, mantendo nomes acessíveis e animações; testar os textos por estado; verificar com `npx nx test ui`
- [x] 4.2 Implementar as marcas em `ProgressBar`: cheia, listrada, atual e vazia; testar os quatro estados, `max` 10 e 11, ausência de `results` e um único `progressbar`; stories `Marcas`, `MarcasFim` e `Barra`; verificar com `npx nx test ui`
- [x] 4.3 Refazer `FeedbackPanel` para caber na página direita ou fixo no celular, conforme a decisão 6, e `FlagImage` com moldura branca e fundo branco preservado; verificar com `npx nx test ui`
- [x] 4.4 Refazer `ResultSummary` em duas colunas a partir de `md`, com placar grande e grade de bandeiras para revisar, mantendo os textos; stories com 0, 3 e 20 erros; verificar com `npx nx test ui`
- [x] 4.5 Refazer `GameCard` com moldura e conteúdo centralizado, story na capa; verificar com `npx nx test ui`
- [x] 4.6 (coordenador) Atualizar `libs/ui/AGENTS.md`: superfícies, `on-brand`, fim do botão 3D, componentes novos e parâmetro `surface`; verificar com o portão 1

## 5. Onda 2 — Agente E: telas do jogo

- [x] 5.1 Montar a pergunta em `FlagQuizGame.tsx`: `Paper spread`, bandeira à esquerda, título, opções e feedback à direita, `CodeStrip` no rodapé, ordem no DOM da decisão 7; adaptar o esqueleto `loading`; verificar com `npx nx test flag-quiz`
- [x] 5.2 Ligar `Stamp`, `results` e o contador "N de M" ao estado existente, sem mudar os arquivos de lógica pura; testar carimbo de acerto, de erro, remoção ao continuar e barra com mais de 10 perguntas; verificar com `npx nx test flag-quiz`
- [x] 5.3 Montar resultado e configuração sobre `Paper`, com rodapé `sticky` legível e "×" trocado por `CloseIcon`; verificar com `npx nx test flag-quiz`
- [x] 5.4 Escrever os e2e em `flag-quiz.spec.ts`: carimbo, "certa" e "sua resposta", bandeira à esquerda das opções no desktop e acima no celular, "Continuar" dentro da tela no celular e nenhuma rolagem horizontal em 320, 768 e 1280 px na pergunta, na configuração e no resultado; manter o teste de estabilidade; o portão 2 confirma
- [x] 5.5 Atualizar as stories e `libs/games/flag-quiz/AGENTS.md` (composição da tela, carimbo, progresso); verificar com `npx nx lint flag-quiz`

## 6. Onda 2 — Agente F: site e temas

- [x] 6.1 Refazer `page.tsx` como capa: título à esquerda e cartão à direita a partir de `md`, brasão com `Guilloche`, 4 bandeiras em linha, "Jogar" e engrenagem lado a lado; a lista continua funcionando com mais de um jogo; verificar com `npx nx lint web`
- [x] 6.2 Atualizar `theme.spec.ts`: escuro `rgb(32, 44, 76)`, claro `rgb(233, 237, 244)`, e um teste novo de que o papel é igual nos dois temas; o portão 2 confirma
- [x] 6.3 Atualizar `home.spec.ts` e `layout.spec.ts`: brasão fora da árvore de acessibilidade, nenhuma rolagem horizontal em 320 px e página inicial e configuração cabendo em 1000×1000; o portão 2 confirma
- [x] 6.4 Atualizar `apps/web/AGENTS.md` (fontes, capa, temas); verificar que os nomes citados existem no código
- [x] 6.6 (ajuste pedido pelo usuário, substitui o layout de 6.1) Pôr os jogos em lista abaixo do título, com `GameCard` compacto, e o cabeçalho nas mesmas margens do conteúdo; verificar com `home.spec.ts`
- [x] 6.5 (coordenador) Rodar o portão 2 e corrigir com os donos o que falhar; verificar que todos os comandos passam

## 7. Onda 3 — Revisão e verificação final

- [x] 7.1 (coordenador) Capturar as 6 telas do site em 1280×800, 768×1024 e 412×839 nos dois temas e, com o agente G, compará-las com a direção; verificar que há um relatório com gravidade por item
- [x] 7.2 Com o agente H, revisar o diff contra as specs, os `AGENTS.md` e a acessibilidade (teclado, foco, leitor de tela, movimento reduzido, contraste); verificar que cada cenário tem um teste ou uma conferência apontada
- [x] 7.3 (coordenador) Corrigir os itens "bloqueia" e "corrigir"; verificar com os testes do projeto afetado e listar ao usuário os "detalhe" que ficaram
- [x] 7.4 (coordenador) Atualizar o `AGENTS.md` da raiz se algo citado mudou e rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate redesign-passport --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `redesign-passport` (skill `openspec-archive-change`) depois da revisão do usuário.
