# Tasks

## 1. Pré-requisito OpenSpec

- [ ] 1.1 Arquivar a mudança `add-flag-quiz-game` (skill `openspec-archive-change`) e verificar que `openspec/specs/flag-quiz/spec.md` e `openspec/specs/games-hub/spec.md` existem e que `openspec validate customize-flag-quiz --strict` passa sem o aviso "target spec does not exist"

## 2. Lógica pura da configuração (`libs/games/flag-quiz`)

- [ ] 2.1 Acrescentar `sovereign` a `QuizCountry` e ajustar os testes e fixtures que constroem `QuizCountry` à mão; verificar com `npx nx test flag-quiz`
- [ ] 2.2 Criar `src/lib/config.ts` com `QuizConfig`, `RoundSizeOption`, `DEFAULT_CONFIG`, `REGIONS` (ordem fixa), `MIN_POOL_SIZE`, `filterCandidates`, `selectPool`, `effectiveRoundSize`, `canStart`, `regionCounts` e `matchesSearch`, com `config.spec.ts` cobrindo: padrão = catálogo inteiro; só Europa; só soberanos (sem `GL`/`AW`); exclusão por código; exclusão sobrevive a desmarcar/remarcar continente; tamanho limitado ao conjunto e `'all'`; `canStart` com 3 e 4; contagens por continente com e sem soberania; busca sem acento ("sao" → São Tomé); verificar com `npx nx test flag-quiz`
- [ ] 2.3 Testar em `round.spec.ts` que `createRound(selectPool(...), rng, effectiveRoundSize(...))` só usa bandeiras do conjunto, inclusive nos distratores (conjunto só Oceania; conjunto de exatamente 4; Brasil excluído nunca aparece em 50 seeds); verificar com `npx nx test flag-quiz`
- [ ] 2.4 Criar `src/lib/config-storage.ts` com `CONFIG_STORAGE_KEY`, `parseStoredConfig`, `loadConfig` e `saveConfig` (versão 1, validação campo a campo, `try/catch` em leitura e escrita), com `config-storage.spec.ts` cobrindo: ida e volta; JSON corrompido; versão desconhecida; continente desconhecido; `regions` vazio; código que não existe no catálogo; `size` inválido; `getItem`/`setItem` que lançam; verificar com `npx nx test flag-quiz`
- [ ] 2.5 Exportar a nova API em `src/index.ts` e verificar com `npx nx lint flag-quiz` e `npx tsc -p libs/games/flag-quiz/tsconfig.lib.json --noEmit`

## 3. Componentes de UI (`libs/ui`)

- [ ] 3.1 Implementar `ToggleChip` (checkbox nativo oculto + rótulo, contagem opcional, ícone de visto quando marcado) com spec (papel `checkbox`, nome acessível, `onChange`, desabilitado) e stories `Desmarcado`, `Marcado`, `ComContagem`, `Desabilitado`; verificar com `npx nx test ui`
- [ ] 3.2 Implementar `Switch` (`role="switch"`, `aria-checked`, rótulo e descrição opcional ligada por `aria-describedby`) com spec e stories `Desligado`, `Ligado`, `ComDescricao`; verificar com `npx nx test ui`
- [ ] 3.3 Implementar `SegmentedControl` (`fieldset`/`legend` + rádios nativos, setas do teclado pelo comportamento nativo, opção desabilitável) com spec e stories `Padrao`, `ComOpcaoDesabilitada`; verificar com `npx nx test ui`
- [ ] 3.4 Implementar `SearchField` (`label` + `input type="search"`, `onChange` com o texto) com spec e stories `Vazio`, `Preenchido`; verificar com `npx nx test ui`
- [ ] 3.5 Implementar `SelectableTile` (checkbox nativo + imagem decorativa `alt=""` `loading="lazy"` + rótulo, estado não só por cor) com spec e stories `Marcado`, `Desmarcado`; verificar com `npx nx test ui`
- [ ] 3.6 Exportar os 5 componentes e seus `Props` em `libs/ui/src/index.ts`, listar os componentes novos em `libs/ui/AGENTS.md` se houver lista, e verificar com `npx nx lint ui` e `npx nx test-storybook ui` sem violações de a11y

## 4. Tela de configuração e integração no jogo

- [ ] 4.1 Criar `src/lib/FlagQuizSetup.tsx` (Client Component controlado: continentes com contagem, "Só países soberanos", tamanho da rodada, `<details>` "Escolher bandeiras (N de M)" com busca, "Incluir todas"/"Excluir todas" sobre as visíveis e grade agrupada por continente, rodapé `aria-live` com "N bandeiras selecionadas · Rodada de X perguntas" ou "Selecione pelo menos 4 bandeiras para começar", "Começar" com `aria-disabled` quando não pode começar, "×" para `exitHref`), com `FlagQuizSetup.spec.tsx` cobrindo cada cenário de `flag-quiz-setup`; verificar com `npx nx test flag-quiz`
- [ ] 4.2 Integrar em `FlagQuizGame`: fases `setup`/`playing`, prop `storage` injetável (padrão `window.localStorage` resolvido no `useEffect`), carregamento da configuração guardada no cliente mantendo o esqueleto `loading` no servidor, `saveConfig` ao começar, rodada sorteada com `selectPool` + `effectiveRoundSize`, "Jogar novamente" com a mesma configuração e "Mudar configuração" no resultado; atualizar `FlagQuizGame.spec.tsx` (testes da rodada passam por "Começar"; novos: rodada de 5 mostra "2 de 5" no progresso e "N de 5 acertos"; configuração guardada volta preenchida; "Mudar configuração" volta preenchida; armazenamento que lança não quebra); verificar com `npx nx test flag-quiz`
- [ ] 4.3 Atualizar `FlagQuizGame.stories.tsx` (armazenamento em memória; nova story `Configuracao` e `ConfiguracaoInsuficiente` só com a Antártida; stories da rodada clicam em "Começar" no `play`; `Resultado` mostra "Mudar configuração") e criar `FlagQuizSetup.stories.tsx`; verificar com `npx nx test-storybook ui`
- [ ] 4.4 Atualizar `libs/games/flag-quiz/AGENTS.md` (tabela de arquivos com `config.ts`, `config-storage.ts`, `FlagQuizSetup.tsx`; fases `setup`/`playing`; regra "distratores só do conjunto"; chave e formato do `localStorage`; comportamentos garantidos pelos testes) e verificar que os nomes citados existem no código

## 5. App (`apps/web`)

- [ ] 5.1 Passar `sovereign` no catálogo de `apps/web/src/app/jogos/bandeiras/page.tsx` e trocar a descrição em `src/games.ts` para não citar "10 perguntas" (ex.: "Veja a bandeira e escolha o país certo. Escolha os continentes e o tamanho da rodada."); verificar com `npx nx build web`
- [ ] 5.2 Atualizar `apps/web/AGENTS.md` (rota `/jogos/bandeiras` abre na configuração; exemplo de `games.ts`) e verificar que o texto bate com o código

## 6. Testes e2e (`apps/web-e2e`)

- [ ] 6.1 Ajustar `home.spec.ts` ("Jogar" leva à configuração com "Começar") e o `beforeEach` de `flag-quiz.spec.ts` (aciona "Começar"); verificar com `npx nx e2e web-e2e`
- [ ] 6.2 Criar `flag-quiz-setup.spec.ts`: só Europa + tamanho 5 → 5 perguntas com respostas e opções europeias e "N de 5 acertos"; Brasil excluído nunca aparece numa rodada "Todas" das Américas; só Antártida bloqueia "Começar" com a mensagem; configuração lembrada após recarregar; "Mudar configuração" volta preenchida; fluxo só com teclado até começar; verificar com `npx nx e2e web-e2e`

## 7. Verificação final

- [ ] 7.1 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e` e `npx nx test-storybook ui`, e verificar que todos passam
- [ ] 7.2 Conferir manualmente no navegador (`npx nx dev web`) a tela de configuração em celular e desktop, com teclado e com `prefers-reduced-motion`, e verificar que `openspec validate customize-flag-quiz --strict` passa com todas as tarefas marcadas

## Workflow follow-up

- Arquivar `customize-flag-quiz` (skill `openspec-archive-change`) depois da revisão.
