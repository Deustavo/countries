# Tasks

## 1. Preparação

- [x] 1.1 Confirmar que `redesign-passport` foi arquivada e comparar os blocos `MODIFIED` desta mudança com `openspec/specs/`, refazendo os que divergirem do texto final; verificar com `openspec validate add-question-types --strict`
- [x] 1.2 Rodar `lint`, `test`, `build` e `e2e` antes de mudar algo; verificar que tudo passa e anotar o que já falhar

## 2. Outros nomes no catálogo

- [x] 2.1 Criar e exportar `normalizeName` em `libs/countries` (decisão 4), com testes de acentos, maiúsculas, hífen, parênteses e espaços; verificar com `npx nx test countries`
- [x] 2.2 Criar `tools/scripts/name-aliases.ts` com a lista da decisão 5 e gravar `aliases` no gerador, com falha para conflito e código inexistente; verificar que "Irlanda" em `GB-NIR` faz a geração falhar e que gerar duas vezes não produz diff
- [x] 2.3 Acrescentar `aliases?` a `Country`, regenerar o catálogo e testar "Holanda", "EUA", "República Tcheca", a ausência de conflitos e uma entrada sem outros nomes; verificar com `npx nx test countries` e que nenhum SVG mudou
- [x] 2.4 Documentar em `libs/countries/AGENTS.md` como acrescentar um outro nome; verificar que os arquivos e comandos citados existem

## 3. Lógica do jogo

- [x] 3.1 Transformar `Question` em união e fazer `createRound` receber `size` e `types` (decisões 1 e 2); testar distribuição com 5, 10 e 20 perguntas, países sorteados distintos, pares com os mesmos 4 países nas duas colunas e conjunto de 4; verificar com `npx nx test flag-quiz`
- [x] 3.2 Criar `answer-text.ts` com `isAcceptedName` e usar a normalização comum em `matchesSearch`; testar todos os cenários de "Correção do nome escrito" e os testes de busca que já existem; verificar com `npx nx test flag-quiz`
- [x] 3.3 Ampliar `roundReducer` com `submit-text`, `give-up`, `pick` e o progresso dos pares (decisão 3); testar texto vazio, "Não sei", seleção trocada e desfeita, começar pelos dois lados, par errado, item já ligado e ação de outro tipo devolvendo o mesmo estado; verificar com `npx nx test flag-quiz`
- [x] 3.4 Atualizar `wrongAnswers` e criar `feedbackMessage`; testar países repetidos na revisão, singular e plural dos erros e acerto com outro nome; verificar com `npx nx test flag-quiz`
- [x] 3.5 Acrescentar `questionTypes` a `QuizConfig`, trocar `canStart` por `startBlocker` e gravar na versão 2 (decisão 9); testar leitura da versão 1, lista vazia, valores desconhecidos e ordem das mensagens; verificar com `npx nx test flag-quiz`

## 4. Componentes de UI

- [x] 4.1 Criar `TextField` com testes de rótulo, estados e `readOnly`, e uma story por estado; verificar com `npx nx test ui`
- [x] 4.2 Criar `ImageOptionButton` com testes de nome acessível, textos visíveis e clique ignorado fora de `idle`, e uma story por estado; verificar com `npx nx test ui`
- [x] 4.3 Criar `MatchTile` com imagem e com texto; testar `aria-pressed`, `aria-disabled` e a letra do par; stories de cada estado, com o maior nome do catálogo em 130 px de largura; verificar com `npx nx test ui`
- [x] 4.4 Fazer `FeedbackPanel` ignorar Enter repetido e testar que um Enter novo continua funcionando; verificar com `npx nx test ui`
- [x] 4.5 Exportar os componentes em `index.ts` e atualizar `libs/ui/AGENTS.md` se surgir uma regra nova; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`

## 5. Telas do jogo

- [x] 5.1 Extrair `FlagToNameQuestion` sem mudar o comportamento; verificar que os testes atuais de `FlagQuizGame` passam com a configuração fixada nesse tipo
- [x] 5.2 Criar `NameToFlagQuestion`, com carimbo junto ao nome; testar nomes acessíveis genéricos, acerto e erro com "Você escolheu"; story própria; verificar com `npx nx test flag-quiz`
- [x] 5.3 Criar `TypeNameQuestion`; testar foco no campo, Enter, "Verificar" com campo vazio, "Não sei" e campo bloqueado após responder; story própria; verificar com `npx nx test flag-quiz`
- [x] 5.4 Criar `MatchPairsQuestion`; testar par certo, par errado anunciado, início pelo nome e fim com e sem erros; stories do início, do meio e do par errado; verificar com `npx nx test flag-quiz`
- [x] 5.5 Ligar os atalhos, o foco e o feedback de cada tipo em `FlagQuizGame`; testar 1–4, 5–8 e números digitados no campo; verificar com `npx nx test flag-quiz`
- [x] 5.6 Acrescentar "Tipos de pergunta" a `FlagQuizSetup` e a mensagem de nenhum tipo marcado, com testes e story; verificar com `npx nx test flag-quiz`
- [x] 5.7 Atualizar `libs/games/flag-quiz/AGENTS.md`: tipos, estado, gravação na versão 2, atalhos e como criar um tipo novo; verificar que os nomes citados existem no código

## 6. Site e testes e2e

- [x] 6.1 Incluir `aliases` em `apps/web/src/app/jogos/bandeiras/catalog.ts`, que só repassa os campos listados, e atualizar a descrição do jogo em `games.ts` e `apps/web/AGENTS.md`, com o texto esperado em `home.spec.ts`; verificar com `npx nx build web` e, em 6.3, com "Holanda" aceito no site
- [x] 6.2 Criar um auxiliar que grava a configuração antes de abrir a página e usá-lo nos testes que supõem múltipla escolha em `flag-quiz.spec.ts` e `layout.spec.ts`; verificar que eles passam sem perder nenhuma checagem
- [x] 6.3 Escrever uma rodada completa de cada tipo novo, uma misturada com o padrão e a leitura de uma configuração da versão 1; verificar com `npx nx e2e web-e2e`
- [x] 6.4 Estender os testes de estabilidade ao responder, "Continuar" visível no celular e ausência de rolagem horizontal em 320, 768 e 1280 px aos três tipos; verificar com `npx nx e2e web-e2e`
- [x] 6.5 Confirmar que a configuração ainda cabe em 1000×1000 sem rolar, ajustando os espaços se preciso; verificar com `layout.spec.ts`

## 7. Verificação final

- [x] 7.1 Jogar uma rodada de cada tipo no navegador em 1280×800 e 412×839, nos dois temas, só com o teclado e com movimento reduzido; verificar cada cenário das specs e corrigir o que falhar
- [x] 7.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate add-question-types --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `add-question-types` (skill `openspec-archive-change`) depois da revisão do usuário.
- Ao arquivar, atualizar o Purpose de `openspec/specs/flag-quiz/spec.md`, que hoje descreve só múltipla escolha.
