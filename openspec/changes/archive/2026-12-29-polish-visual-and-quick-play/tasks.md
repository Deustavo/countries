# Tasks

## 1. Pré-requisito OpenSpec

- [x] 1.1 Confirmar que `customize-flag-quiz` foi concluída e arquivada (skill `openspec-archive-change`); verificar que `openspec/specs/flag-quiz-setup/spec.md` existe e que `openspec validate polish-visual-and-quick-play --strict` passa sem o aviso "target spec does not exist"

## 2. Espaço da barra de rolagem

- [x] 2.1 Acrescentar `scrollbar-gutter: stable` à regra `html` de `libs/ui/src/styles/theme.css` e registrar a regra em `libs/ui/AGENTS.md` (seção Estilo); verificar com `npx nx build web`
- [x] 2.2 Criar `apps/web-e2e/src/layout.spec.ts`, só no projeto `chromium` e com `launchOptions.ignoreDefaultArgs: ['--hide-scrollbars']`: confere que a barra tem largura maior que zero e que a posição horizontal e a largura do título e do conteúdo são iguais com e sem rolagem, na mesma página e entre páginas; verificar que o teste falha sem a regra de 2.1 e passa com ela

## 3. Seção recolhível (`libs/ui`)

- [x] 3.1 Criar `src/lib/disclosure/Disclosure.tsx` conforme a decisão 2 do design e exportá-lo com `DisclosureProps`; criar `Disclosure.spec.tsx` cobrindo: começa fechada, `defaultOpen`, `aria-expanded`, `aria-controls`, `inert` quando fechada, filhos só montados após a primeira abertura e mantidos ao fechar, Enter e Espaço; verificar com `npx nx test ui`
- [x] 3.2 Criar as stories `Fechada`, `Aberta` e `ConteudoLongo`, conferindo que o contorno de foco não é cortado; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 3.3 Documentar em `libs/ui/AGENTS.md` que seções recolhíveis usam `Disclosure`, animado por padrão, e não `<details>`; verificar que os nomes citados existem no código
- [x] 3.4 Trocar o `<details>` de `FlagQuizSetup.tsx` por `Disclosure`; ajustar `FlagQuizSetup.spec.tsx`, `FlagQuizGame.spec.tsx` e stories que dependam da lista fechada, e testar que busca e exclusões sobrevivem a fechar e reabrir; verificar com `npx nx test flag-quiz`
- [x] 3.5 Ajustar o seletor `summary` em `apps/web-e2e/src/flag-quiz-setup.spec.ts` e acrescentar testes: altura intermediária ao abrir e ao fechar, inversão no meio da animação, mudança imediata com `reducedMotion: 'reduce'`, Tab pula o conteúdo fechado e nenhuma imagem da lista é pedida antes da primeira abertura; verificar com `npx nx e2e web-e2e`

## 4. Início direto da rodada

- [x] 4.1 Acrescentar a prop `startAt?: 'setup' | 'round'` (padrão `'setup'`) a `FlagQuizGame` conforme as decisões 3 e 4 do design; testar: rodada com a configuração guardada, sem nada guardado, armazenamento que lança, configuração insuficiente cai na configuração com a mensagem, foco no título da pergunta, e início direto sem gravar; verificar com `npx nx test flag-quiz`
- [x] 4.2 Criar a story `InicioDireto` e atualizar `libs/games/flag-quiz/AGENTS.md` (fases, `startAt`, quando a configuração é gravada, seção de hidratação); verificar com `npx nx test-storybook ui`
- [x] 4.3 Criar a rota `apps/web/src/app/jogos/bandeiras/configurar/page.tsx`, com título próprio nos metadados, passar `startAt="round"` em `/jogos/bandeiras` e compartilhar a montagem do catálogo; atualizar a tabela de rotas de `apps/web/AGENTS.md`; verificar com `npx nx build web` que as duas rotas são estáticas
- [x] 4.4 Ajustar os e2e existentes: `flag-quiz-setup.spec.ts` entra por `/jogos/bandeiras/configurar`, e o `beforeEach` de `flag-quiz.spec.ts` não aciona mais "Começar"; acrescentar: só Europa + tamanho 5, voltar ao início e "Jogar" dá uma rodada de 5 sem configuração; sair pelo "×" não salva; verificar com `npx nx e2e web-e2e`

## 5. Botões do cartão

- [x] 5.1 Acrescentar `shape: 'square'` a `buttonClasses`/`Button` e criar e exportar `GearIcon`, com testes e a story `Quadrado` (com `aria-label`); verificar com `npx nx test ui` e `npx nx test-storybook ui`
- [x] 5.2 Acrescentar `configurable` a `GameEntry` e `gameSettingsHref` em `apps/web/src/games.ts`, e mostrar os dois links no cartão em `src/app/page.tsx`; atualizar `apps/web/AGENTS.md` (registro e passos para adicionar um jogo); verificar com `npx nx build web`
- [x] 5.3 Atualizar `apps/web-e2e/src/home.spec.ts`: "Jogar" abre a primeira pergunta; "Configurar Bandeiras" abre a configuração; os dois botões estão na mesma linha e com a mesma altura, e a engrenagem é quadrada, em desktop e celular; verificar com `npx nx e2e web-e2e`

## 6. Verificação final

- [x] 6.1 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui` e `npm run test:storybook:light`, e verificar que todos passam
- [ ] 6.2 Conferir no navegador, nos dois temas, em desktop e celular emulado com CPU reduzida: nada se move quando a barra aparece, a lista abre e fecha com fluidez e os botões do cartão estão alinhados; verificar que `openspec validate polish-visual-and-quick-play --strict` passa

## Workflow follow-up

- Arquivar `polish-visual-and-quick-play` (skill `openspec-archive-change`) depois da revisão.
