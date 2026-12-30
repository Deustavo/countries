# Tasks

## 1. Lógica pura

- [x] 1.1 Criar `difficulty.ts` em `libs/games/flag-quiz/src/lib` com os níveis, os rótulos, `QuizSettings`, `activeConfig`, `selectDifficulty` e `customize` (decisões 1 e 2) e exportar o necessário; testar que todos os códigos existem no catálogo, que cada nível contém o anterior, as tentativas 3/2/1, os exemplos das specs, a volta aos ajustes customizados e o caso sem ajustes; verificar com `npx nx test flag-quiz`
- [x] 1.2 Descontar `excluded` em `regionCounts` (decisão 5), com teste em `config.spec.ts`; verificar com `npx nx test flag-quiz`
- [x] 1.3 Passar `config-storage.ts` para a versão 4 (decisão 3); testar ida e volta, leitura das versões 1 a 3 como customizado, dado corrompido, dificuldade inválida e armazenamento que lança; verificar com `npx nx test flag-quiz`

## 2. Configuração e rodada

- [x] 2.1 Pôr o grupo "Dificuldade" no topo de `FlagQuizSetup`, com o anúncio da mudança para leitores de tela, e ligar `QuizSettings` em `FlagQuizGame`; testar a troca de nível, a passagem para "Customizado" por cada tipo de controle, a busca que não muda nada, a gravação só ao "Começar" e a rodada direta no fácil; verificar com `npx nx test flag-quiz`
- [x] 2.2 Criar stories da configuração em cada dificuldade e ajustar as existentes; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 2.3 Atualizar `libs/games/flag-quiz/AGENTS.md` (arquivos, níveis e como mudar as listas, gravação, contagens); verificar que os nomes citados existem no código
- [x] 2.4 Ajustar os e2e que dependem do padrão antigo e testar no navegador: trocar de nível, editar, recarregar, sair sem começar, uso por teclado, configuração antiga e a tela em 1000 × 1000 sem rolar; verificar com `npx nx e2e web-e2e`

## 3. Página inicial

- [x] 3.1 Mostrar a dificuldade no cartão (decisão 4), com `showsDifficulty` no registro de jogos, e atualizar `apps/web/AGENTS.md`; verificar no `npx nx build web` que o catálogo não entra no pacote da página inicial
- [x] 3.2 Testar no navegador: primeira visita, volta depois de jogar em outro nível (pelo jogo e pelo navegador), customizado, armazenamento bloqueado, descrição acessível, alinhamento com a engrenagem e altura do cartão; verificar com `npx nx e2e web-e2e`
- [x] 3.3 Criar em `libs/ui` o botão de duas linhas (`shape: 'stacked'` e `ButtonCaption`), com teste, stories e `AGENTS.md`, e mostrar a dificuldade dentro de "Jogar"; verificar com `npx nx test ui`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `npx nx e2e web-e2e`

## 4. Verificação final

- [x] 4.1 Conferir as duas telas no navegador, em celular (320 px) e computador e nos dois temas; verificar cada cenário das specs e corrigir o que falhar
- [x] 4.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate add-difficulty-presets --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `add-difficulty-presets` (skill `openspec-archive-change`) depois da revisão do usuário.
