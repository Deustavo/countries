# Tasks

## 1. Base

- [x] 1.1 Criar uma branch a partir da `main` atual e levar para ela o código da prova de conceito (design, Context); verificar com `npx nx run-many -t lint test build`
- [x] 1.2 Abrir a prova de conceito num celular real, com o usuário, e girar, dar zoom e responder; verificar que o movimento é fluido e, se não for, aplicar a mitigação do design antes de seguir

## 2. Lib `game-kit`

- [x] 2.1 Criar `libs/games/game-kit` com a tag `type:game-kit`, o alias no `tsconfig.base.json` e a regra no `eslint.config.mjs` (decisão 2); verificar que o lint aceita `flag-quiz` → `game-kit` e recusa `game-kit` → `flag-quiz`
- [x] 2.2 Mover sorteio, conjunto, dificuldade e gravação para o `game-kit`, parametrizados por jogo, com os testes; verificar com `npx nx run-many -t test -p game-kit,flag-quiz`, inclusive a leitura das versões 1 a 3
- [x] 2.3 Mover `GameSheet`, os botões de saída e `EndlessHeader`, e extrair `RoundSetup` de `FlagQuizSetup`, com testes e stories; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 2.4 Conferir que o jogo de bandeiras não mudou; verificar com `npx nx e2e web-e2e`, sem alterar nenhum teste e2e existente
- [x] 2.5 Escrever `libs/games/game-kit/AGENTS.md` e atualizar o `AGENTS.md` da raiz e o de `flag-quiz`; verificar que os arquivos e nomes citados existem

## 3. Mapa e globo

- [x] 3.1 Completar `generate-globe.ts`: pontos para todas as entradas sem contorno e falha se faltar alguma (decisão 3); verificar que rodar duas vezes não gera diff e que o teste acha as 237 entradas
- [x] 3.2 Gerar `world-map.svg` (decisão 7); verificar que tem no máximo 40 KB e que os continentes são reconhecíveis numa captura de tela
- [x] 3.3 Ajustar a cena: marcadores só do conjunto, resposta centralizada acima do painel, destaque do país selecionado, vários países errados e nova tentativa depois de falha; verificar com `npx nx test map-globe` e no navegador
- [x] 3.4 Expor a cena para os testes só com o sinalizador (decisão 8) e criar o e2e que seleciona os 237 países com mouse e com toque; verificar que passa contra `next dev` e contra o build

## 4. Rodada

- [x] 4.1 Criar o reducer da rodada: seleção, confirmação pelo botão e pelo segundo toque, intervalo mínimo (decisão 4), tentativas, "Não sei", país repetido, rodada infinita e "Encerrar"; verificar com testes de cada cenário de `map-globe`
- [x] 4.2 Montar a tela da rodada (decisão 5): pergunta conforme "Mostrar na pergunta", barra com "Não sei" e "Confirmar", aviso de tentativas, feedback, confirmação de saída e cabeçalho da rodada infinita; verificar com testes de componente que usam o globo falso
- [x] 4.3 Montar o resultado na folha, com as três ações; verificar o foco no título e as trocas de tela nos testes
- [x] 4.4 Tratar teclado (Enter seleciona e depois confirma), leitor de tela sem revelar o nome do país selecionado, movimento reduzido, carregamento e falha do globo; verificar cada cenário no navegador, inclusive com a rede e o WebGL bloqueados
- [x] 4.5 Conferir a rodada em 320 × 568, celular deitado, 412 e 1280 px, nos dois temas; verificar que não há rolagem, que a barra de botões cabe e que a resposta fica visível acima do painel

## 5. Configuração

- [x] 5.1 Criar a configuração do globo sobre o `game-kit`: `prompt`, conjunto sem `GB-*`, níveis e gravação em chave própria; verificar com testes dos totais 57, 154 e 237, das tentativas e de dados inválidos
- [x] 5.2 Montar a tela com `RoundSetup` e "Mostrar na pergunta", com stories de cada dificuldade; verificar com `npx nx test map-globe`, `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 5.3 Criar `/jogos/mapa` e `/jogos/mapa/configurar`, com a troca de endereço e de título; verificar com e2e de rodada direta, configurar e começar, recarregar e "Mudar configuração"

## 6. Página inicial

- [x] 6.1 Trocar `previewFlags` por `preview` no registro e mostrar o mapa-múndi no cartão (decisão 7); verificar em 320, 412 e 1280 px, nos dois temas
- [x] 6.2 Tornar "Países no mapa" disponível, com engrenagem e dificuldade própria (decisão 6); verificar com e2e que as dificuldades dos dois jogos são independentes e atualizar o teste do "Em breve"
- [x] 6.3 Conferir no build que a página inicial não baixa three.js, o mapa do globo nem o catálogo; verificar com um e2e que inspeciona os arquivos pedidos
- [x] 6.4 Atualizar `AGENTS.md` de `apps/web`, de `map-globe` e da raiz, e o `README.md` com as fontes do mapa; verificar que os comandos citados funcionam

## 7. Verificação final

- [ ] 7.1 Percorrer todos os cenários das specs no navegador, no computador e num celular real; corrigir o que falhar
- [x] 7.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate add-map-globe-game --strict`; verificar que tudo passa

## Workflow follow-up

- Arquivar `add-map-globe-game` (skill `openspec-archive-change`) depois da revisão do usuário.
- Remover a worktree `countries-globo-poc` e a branch `poc/globo-3d`, com a confirmação do usuário.
