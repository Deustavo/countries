# Design

## Context

O site é estático, hospedado na Vercel, e a lógica do jogo (`round.ts`, `round-state.ts`, `answer-text.ts`, catálogo) já é pura, com sorteio injetável. As telas das perguntas recebem a pergunta e a resposta por props e não sabem de onde vêm. Motivação em `proposal.md`; comportamento em `specs/`.

O usuário não tem experiência com segurança de API e quer que agentes mantenham o projeto. Por isso, as regras precisam falhar sozinhas (lint, tipos, testes) e não só estar escritas.

## Goals / Non-Goals

**Goals:**
- Uma única implementação das regras do jogo, usada pelo site e pela API.
- API pequena: um serviço, sem banco à parte, sem segredos para guardar.
- Custo zero, sem risco de cobrança.

**Non-Goals:**
- Impedir trapaça de quem inspeciona a página. A imagem precisa chegar ao navegador, e dela se descobre o país. O servidor impede pontos falsos, tempo falso e ver perguntas antes da hora.
- Suportar mais do que algumas centenas de partidas por dia.

## Decisions

### 1. Cloudflare Workers com um Durable Object por partida e um para a fila

O Durable Object é um processo único, com WebSocket, armazenamento e alarme próprios: exatamente uma partida. O plano gratuito aceita Durable Objects com SQLite, com 100 mil pedidos e 13 mil GB-s por dia; passado o limite, as operações falham, sem cobrança. Pela conta de 128 MB ativos por pouco mais de 2 minutos, isso dá cerca de 800 partidas por dia.

Alternativas:
- **Render grátis:** Node comum, mais conhecido, mas desliga depois de 15 minutos sem uso e leva cerca de 1 minuto para voltar; reinícios apagariam as partidas em memória.
- **Funções da Vercel:** não servem como processo único que guarda a partida e o cronômetro.
- **Supabase/Firebase:** a correção teria de ir para funções à parte, e as regras de acesso ao banco são fáceis de errar.

O custo é ficar preso à Cloudflare. A decisão 4 limita isso à camada de transporte.

### 2. O contrato

- `GET /queue` abre o WebSocket da fila. A primeira mensagem é `search`, com a versão do contrato e, se a pessoa volta de uma partida desfeita, a credencial dela, que dá direito à frente da fila. A API responde `searching` e, formada a dupla, `matched`, com o identificador da partida e a credencial, e fecha.
- `GET /matches/:id` abre o WebSocket da partida. A primeira mensagem é `join`, com a versão e a credencial. Ela vai na mensagem, e não no endereço, porque endereços acabam em registros.
- `GET /health` serve para conferir a publicação.
- Em 10 segundos sem a primeira mensagem, a conexão fecha.
- Depois: `answer`, com uma ação que o `roundReducer` já entende (`select`, `submit-text`, `give-up`, `pick`), `continue` e `leave`. As duas primeiras levam o número da pergunta, para ignorar cliques atrasados.
- A resposta é sempre o **estado inteiro visto por aquele jogador**: fase, tempo restante, a pergunta atual e a resposta dela, os próprios pontos, a posição e a conexão do adversário. Voltar de uma queda é receber esse estado de novo, sem caso especial.
- Erros são códigos fixos: `match-not-found`, `rate-limited`, `invalid-message`, `outdated-client`, `unavailable`.

O tempo vai como "faltam N ms", contado no navegador com `performance.now()`, para não depender do relógio do aparelho.

O site mostra cada ação **na hora** e confirma depois. A primeira versão esperava a API a cada clique, e o jogo parecia travado. Como funciona:

- O site aplica a ação com o mesmo `roundReducer` da API (`online/optimistic.ts`). Só os pontos esperam, porque dependem do relógio dela.
- Cada ação tem um `id` crescente. O estado diz até qual a API já tratou (`handled`); a tela é sempre o último estado confirmado mais as ações pendentes, e uma divergência se corrige sozinha.
- Depois de uma queda, o site reenvia as pendentes, e a API ignora as repetidas. Sem confirmação em 5 segundos, a conexão é refeita.
- Com a resposta corrigida, a API já manda a pergunta seguinte. Durante uma queda, "Continuar" espera: senão a pergunta seria respondida sem o tempo dela contar.

### 3. O código do jogo é copiado deste repositório para a API

`npm run sync:game`, na API, copia para `vendor/countries/` os arquivos puros necessários e o contrato (`libs/games/flag-quiz/src/lib/online/protocol.ts`), com o commit de origem num arquivo. A cópia é versionada, não se edita à mão, e `npm run vendor:check`, parte do `npm run check`, compara os hashes. O sentido é sempre site → API.

Um pacote npm exigiria publicar uma versão a cada ajuste, e juntar os repositórios contraria o pedido. Reescrever as regras na API faria os dois lados divergirem.

O `AGENTS.md` do site passa a dizer: mudou um arquivo da lista, sincronize a API. Mudança incompatível no contrato sobe a versão dele, e a API é publicada antes do site.

### 4. Camadas da API

| Camada | Conteúdo | Pode importar |
| --- | --- | --- |
| `src/match/` | Regras puras: formar duplas, entrar, responder, tempo, pontos, visão de cada jogador. Recebe `now` e `rng` | `vendor/` |
| `src/protocol/` | Validação das mensagens com Zod, em objetos estritos | `vendor/` |
| `src/objects/` | Durable Objects da fila e da partida: conexões, gravação e alarme | `match`, `protocol` |
| `src/http/` | Rotas, origem, limite de uso, cabeçalhos | `objects`, `protocol` |

O ESLint recusa imports fora da tabela. `match` não conhece Cloudflare, o que facilita os testes e uma eventual troca de hospedagem.

A visão enviada ao jogador é montada campo a campo, e nunca copiando o estado, para um campo novo não vazar sozinho.

### 5. Tempo, gravação e descarte

- O estado é gravado antes de responder, porque o Durable Object pode ser desligado entre mensagens. As conexões usam a API de hibernação, para a fila parada não gastar o limite.
- Há um só alarme, sempre no próximo prazo: fim da contagem, fim da partida, jogador que não chegou ou descarte. Cada mensagem também confere o prazo antes de ser aplicada, porque o alarme pode atrasar.
- O descarte apaga todo o armazenamento da partida.

### 10. Fila

Um único Durable Object guarda a fila, para duas pessoas que chegam juntas nunca ficarem em filas diferentes. Ele processa uma entrada por vez, o que impede pôr alguém em duas partidas. A fila é a própria lista de conexões abertas, ordenada pela chegada: quem fecha a página sai dela sozinho.

Uma conexão pode morrer sem avisar, como num celular que perde o sinal. O site manda um `ping` a cada 10 segundos, respondido sem acordar o objeto, e a fila ignora quem não dá sinal há 25 segundos. Se mesmo assim a dupla incluir alguém que sumiu, a partida se desfaz em 10 segundos e quem ficou volta à frente da fila.

### 6. Segurança

| Risco | Medida |
| --- | --- |
| Pontos falsos | O servidor corrige e marca o tempo; o contrato não tem campo de pontos |
| Entrar na partida dos outros | Identificador aleatório da partida e credencial de 128 bits por jogador, sorteados no servidor e guardados no `sessionStorage` |
| Outros sites usando a API | Lista de origens em `ALLOWED_ORIGINS`, conferida também no WebSocket, que não passa por CORS |
| Excesso de uso | Limite por IP (30 conexões por minuto), 1 KB por mensagem, 20 mensagens por segundo, 6 conexões por partida e 500 na fila |
| Vazar dados | Sem contas nem nomes; registros só com evento, código de erro e duração |
| Dependência ruim | Poucas dependências, `npm ci`, `npm audit` e Dependabot |

A origem só protege contra navegadores: um programa pode falsificá-la. Os limites valem para esse caso. O IP é usado só como chave do limitador, e os números são folgados porque várias pessoas podem dividir o mesmo.

### 7. Como os agentes são guiados na API

- `AGENTS.md`: mapa das camadas, comandos, convenções, regras de segurança com o porquê, e definição de pronto. `CLAUDE.md` só aponta para ele, como aqui.
- OpenSpec com as mesmas skills. Em `openspec/config.yaml`, uma regra obriga o `design.md` a ter uma seção "Segurança" (entrada nova, dado novo, limite) e o `tasks.md` a ter os testes de abuso.
- `npm run check` roda formatação, lint, tipos, testes e `npm audit`. O GitHub Actions roda o mesmo a cada push.
- Testes de contrato percorrem **todos** os tipos de mensagem com entradas inválidas. Um tipo novo sem casos de teste não compila.
- `docs/operacao.md`, para o usuário: publicar, ver erros, voltar à versão anterior e desligar.

### 8. No site

- As telas ficam em `libs/games/flag-quiz/src/lib/online/`, porque reutilizam as perguntas, e um jogo não importa outro. A escolha do componente por tipo de pergunta e os atalhos de teclado saem de `FlagQuizGame` para uso das duas telas. Uma entrada própria, `@countries/flag-quiz/online`, evita que o jogo sozinho baixe o modo online.
- `useMatch` cuida da conexão: entrada, volta com espera crescente e estado. Recebe o criador do WebSocket por parâmetro, para os testes.
- `libs/ui` ganha `Countdown` e `OpponentProgress`, sem conhecer o jogo.
- `apps/web` lê `NEXT_PUBLIC_MATCH_API_URL` e a passa por prop. Sem ela, a página mostra o aviso de indisponível.
- No cartão, `games.ts` ganha `online?: true`. Os botões ficam em duas linhas, porque lado a lado não cabem em 320 px com a engrenagem; a ilustração desse cartão encolhe na mesma medida.
- A credencial fica no `sessionStorage`: recarregar volta à partida, e outra aba é outra pessoa.

### 9. Testes entre os dois repositórios

Os e2e do site simulam a API no Playwright, para rodarem sem o outro repositório. Um teste à parte, `npm run e2e:online`, usa a API de verdade em `localhost:8787` com dois navegadores. Ele roda antes de publicar.

## Risks / Trade-offs

- [Pouca gente ao mesmo tempo: muitas buscas terminam sem adversário] → "Jogar sozinho" aparece depois de 1 minuto, e uma só fila, no médio, junta todo mundo.
- [Alguém pode jogar contra si mesmo em duas abas] → Aceito: não há ranking nem prêmio, e serve para testar.
- [As cópias do jogo ficam velhas na API] → A API manda as perguntas prontas e corrige sozinha: uma lista antiga de países não quebra a partida. O contrato tem versão.
- [O limitador é aproximado e por região: na API publicada, demorou uns 35 segundos para começar a barrar] → Serve contra abuso comum; o limite diário do plano segura o resto.
- [Alguém gasta o limite diário de propósito] → O modo online para até o dia seguinte, sem cobrança; o resto do site não depende dele.
- [Quem inspeciona a página vê a pergunta seguinte enquanto lê a correção] → Aceito: não há ranking nem prêmio, e a resposta da pergunta atual já vai para o navegador.
- [A distância até o servidor pesa nos pontos] → O tempo é medido por pergunta e jogador; 50 ms valem meio ponto.
- [O botão "Jogar" muda de nome] → Os e2e que o procuram são atualizados na mesma tarefa.

## Migration Plan

1. Publicar a API, com as origens do site, e conferir `/health`.
2. Definir `NEXT_PUBLIC_MATCH_API_URL` na Vercel e publicar o site.
3. Jogar uma partida de verdade entre dois aparelhos.

Para voltar atrás: tirar `online` de `games.ts` esconde o botão; `wrangler rollback` volta a API à versão anterior. Não há dados para migrar.
