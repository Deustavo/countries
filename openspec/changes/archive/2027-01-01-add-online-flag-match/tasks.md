# Tasks

As tarefas dos grupos 1 a 4 acontecem no repositório novo, `../countries-api`, exceto a 2.1.

## 1. Repositório da API

- [x] 1.1 Conferir na documentação atual da Cloudflare os limites gratuitos de Durable Objects e se o limitador de uso vale no plano gratuito; verificar registrando fonte e data em `docs/operacao.md` e, se não valer, ajustar a decisão 6 do design. O limitador vale no plano gratuito, com folga (medido na API publicada)
- [x] 1.2 Criar o projeto com TypeScript estrito, Wrangler, ESLint, Prettier e Vitest no ambiente dos Workers, com `GET /health`; verificar com `npm run check` e uma chamada a `localhost:8787/health`
- [x] 1.3 Configurar as regras de import entre camadas (decisão 4) e de segurança no ESLint; verificar que um import proibido e um `console.log` fazem o lint falhar
- [x] 1.4 Escrever `AGENTS.md`, `CLAUDE.md` e `README.md` e instalar o OpenSpec com as skills e as regras da decisão 7; verificar que `openspec validate --all --strict` passa e que todo comando citado funciona
- [x] 1.5 Configurar GitHub Actions e Dependabot; verificar que os comandos do workflow passam localmente a partir de `npm ci`

## 2. Contrato e código compartilhado

- [x] 2.1 No site, criar `online/protocol.ts` com as mensagens, os erros e a versão, sem React; verificar com `npx nx run-many -t lint test -p flag-quiz`
- [x] 2.2 Criar `npm run sync:game` (decisão 3); verificar que rodar duas vezes não gera diff e que editar a cópia à mão faz `npm run check` falhar
- [x] 2.3 Validar as mensagens com Zod estrito; verificar com testes de todos os tipos com campo a mais, a menos, valor inválido, texto que não é JSON e mais de 1 KB

## 3. Regras da partida

- [x] 3.1 Implementar em `src/match/` a formação de duplas e o começo da partida: ordem de chegada, conexão morta, credencial, contagem, saída e jogador que não chega; verificar com testes de cada cenário de `online-matchmaking` que depende do servidor
- [x] 3.2 Implementar respostas, avanço, pontos e os três fins da partida, sobre o `roundReducer`; verificar com testes de cada cenário de `online-match`, inclusive 180, 150 e 100 pontos, empate e resposta atrasada
- [x] 3.3 Montar a visão de cada jogador; verificar que, em todas as fases, ela não contém as perguntas seguintes, a credencial do adversário nem os pontos dele antes do fim

## 4. Conexões e proteção

- [x] 4.1 Implementar os Durable Objects da fila e da partida: conexões com hibernação, gravação, alarme e descarte; verificar com testes no ambiente dos Workers que jogam uma partida inteira, reiniciam o objeto no meio e conferem o armazenamento vazio no fim, e com testes da fila: duas pessoas chegando juntas, número ímpar, cancelamento e volta à frente
- [x] 4.2 Implementar as rotas, a lista de origens, o limite de uso e os limites por conexão (decisão 6); verificar com um teste para cada linha da tabela de riscos
- [x] 4.3 Implementar registros sem dados pessoais; verificar com um teste que joga uma partida e procura IP, credencial e texto digitado no que foi registrado
- [x] 4.4 Registrar o comportamento da API em `openspec/specs/` do repositório novo e completar `AGENTS.md` com o passo a passo de uma mensagem nova; verificar com `openspec validate --all --strict`
- [x] 4.5 Rodar uma revisão de segurança do repositório inteiro e corrigir o que ela achar; verificar com `npm run check`

## 5. Site: componentes

- [x] 5.1 Criar `Countdown` e `OpponentProgress` em `libs/ui`, com testes e stories de cada variação; verificar com `npx nx test-storybook ui` e `npm run test:storybook:light`
- [x] 5.2 Extrair de `FlagQuizGame` a escolha da pergunta e os atalhos de teclado; verificar que os testes atuais do jogo passam sem alteração

## 6. Site: modo online

- [x] 6.1 Implementar `useMatch` (decisão 8); verificar com testes de entrada, queda, volta, erro, API ausente e versão antiga, com um WebSocket falso
- [x] 6.2 Montar espera, espera longa e contagem; verificar com testes de componente de cada cenário de `online-matchmaking`
- [x] 6.3 Montar a partida e o resultado; verificar com testes de componente de cada cenário de `online-match`, inclusive foco, atalhos e anúncios do cronômetro
- [x] 6.4 Criar a rota `/jogos/bandeiras/online` e a leitura de `NEXT_PUBLIC_MATCH_API_URL`; verificar com e2e de esperar, cancelar, achar adversário, jogar, tempo esgotado e API fora do ar, em 320, 412 e 1280 px e nos dois temas
- [x] 6.5 Atualizar os `AGENTS.md` da raiz, de `apps/web` e de `flag-quiz` (o de `ui` não lista componentes e não muda), inclusive a regra de sincronizar a API; verificar que os arquivos e nomes citados existem

- [x] 6.6 Mostrar cada ação na hora e confirmar depois: ações numeradas e pergunta seguinte na API, `online/optimistic.ts` no site; verificar com testes de confirmação, discordância, reenvio e queda, e com um e2e em que a API ainda não respondeu

## 7. Página inicial

- [x] 7.1 Mostrar "Jogar sozinho" e "Jogar online" no cartão e atualizar os e2e que procuram "Jogar Bandeiras do mundo"; verificar em 320, 412 e 1280 px que tudo cabe, sem rolagem vertical em 1000 × 1000, e que a página inicial não baixa o modo online

## 8. Integração e publicação

- [x] 8.1 Criar `npm run e2e:online`, com dois navegadores e a API de verdade; verificar formação da dupla, partida completa, queda no meio, abandono e fim por tempo
- [x] 8.2 Rodar `npx nx run-many -t lint test build`, `npx nx e2e web-e2e`, `npx nx test-storybook ui`, `npm run test:storybook:light` e `openspec validate add-online-flag-match --strict` no site, e `npm run check` na API; verificar que tudo passa
- [x] 8.3 Com o usuário: criar o repositório no GitHub e a conta gratuita na Cloudflare, sem forma de pagamento, publicar a API e configurar a Vercel (Migration Plan); verificar `/health` no endereço público
- [x] 8.4 Com o usuário, jogar uma partida entre um computador e um celular em redes diferentes; verificar tempo, andamento do adversário e resultado nos dois

## Workflow follow-up

- Arquivar `add-online-flag-match` (skill `openspec-archive-change`) depois da revisão do usuário.
