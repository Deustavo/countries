# Design

## Context

Motivação em `proposal.md`; comportamento em `specs/`. O lado da API (como conta, limites, segurança) está em `countries-api/openspec/changes/add-player-count/design.md`.

O que existe e pesa no desenho:

- A página inicial é estática e não baixa o modo online (`home.spec.ts` confere). `@countries/game-kit/online` traz as telas junto, então ela não pode importar dessa entrada.
- "Jogar sozinho" já é um botão de duas linhas: `buttonClasses({ shape: 'stacked' })` com `ButtonCaption`, que reserva a altura da linha vazia. `src/difficulty.tsx` já preenche a linha no cliente com `useSyncExternalStore`.
- "Jogar online" é um `LeaveLink`, e um link não tem `disabled`.

## Goals / Non-Goals

**Goals:**
- Um pedido por consulta, qualquer que seja o número de cartões.
- Lógica testável sem React, sem rede e sem relógio de verdade.

**Non-Goals:**
- Garantir que a fila aceite quem clica. O servidor pode cair entre a consulta e o clique: a página online continua com o próprio aviso de indisponível.

## Decisions

### 1. Número por jogo, na segunda linha

Cada cartão mostra as pessoas do próprio jogo, porque as filas são separadas: o total faria alguém entrar numa fila vazia achando que há gente nela. Zero também aparece ("0 jogadores online"), para não esconder que a espera pode ser longa.

"Servidor offline" ocupa a mesma segunda linha, e "Jogar online" continua em cima. O botão não muda de tamanho, e a pessoa ainda sabe o que está desabilitado. Alternativa: trocar o texto inteiro por "Servidor offline", numa linha só.

### 2. Consulta numa entrada leve do `game-kit`

- `protocol.ts` comum ganha `PLAYERS_PATH` (`/players`) e `PlayersResponse = { players: Record<string, number> }`. É acréscimo: `PROTOCOL_VERSION` continua 1. A API copia o arquivo.
- `game-kit/src/lib/online/players.ts`, pela entrada nova `@countries/game-kit/online/players`, sem React e sem importar nada além do contrato:
  - `createPlayersStore({ apiUrl, fetch })`, com `subscribe` e `getSnapshot`. O estado é `{ status: 'checking' }`, `{ status: 'online', players }` ou `{ status: 'offline' }`, e o objeto só muda quando o conteúdo muda;
  - a consulta começa com o primeiro assinante e para com o último, então sair da página inicial a encerra;
  - `playersLabel(count)`, com o singular e o milhar em pt-BR.
- A resposta é conferida antes do uso: cada número tem de ser inteiro e não negativo. Um jogo que falta na resposta fica disponível, sem número.
- Tempo de espera de 5 segundos com `AbortController` e um temporizador comum, que segue o relógio falso dos testes, `cache: 'no-store'` e sem cabeçalhos próprios, para o navegador não mandar antes um pedido de permissão (`OPTIONS`).
- 429 mantém o estado. Qualquer outra falha é `offline`, sem segunda tentativa: a próxima consulta, 20 segundos depois, corrige um erro passageiro.

Alternativas: um WebSocket aberto na página inicial (número ao vivo, mas cada visitante seguraria uma conexão do plano gratuito); consultar no servidor do Next (a página deixaria de ser estática).

### 3. No app

- `src/online-button.tsx`, Client Component: cria um só store para a página e mostra, conforme o estado, o `LeaveLink` ou um `Button`, os dois com `variant: 'secondary'`, `shape: 'stacked'` e a mesma `ButtonCaption`, ligada por `aria-describedby`.
- **Desabilitado é `<button aria-disabled="true">`**, sem ação, como pede `libs/ui/AGENTS.md`: tem a mesma aparência do `disabled` nativo, mas continua alcançável pelo teclado, e o leitor de tela consegue dizer por que não funciona. Alternativa: o link com `aria-disabled`, que ainda abriria em outra aba com o botão do meio.
- Como o elemento troca de link para botão, quem estava com o foco nele o perderia: o componente devolve o foco ao elemento novo, só se o antigo o tinha.
- Em `games.ts`, `online: true` vira `online: 'flags'` e `online: 'map'`, o nome do jogo na API. É serializável, e quem testa `game.online` continua funcionando.
- No HTML do servidor o estado é `checking`: link ativo, com a segunda linha vazia já no lugar. Sem JavaScript, o botão continua sendo um link que funciona.

### 4. Testes sem API

Os e2e comuns rodam sem API, e agora isso desabilita o botão. `apps/web-e2e/src/match-api.ts` ganha `mockPlayers(page, players | 'offline')`, que responde `**/players` com o cabeçalho de CORS. Todo teste que aciona "Jogar online", ou mede o botão, passa a usá-lo antes de abrir a página.

## Risks / Trade-offs

- [Site novo com API antiga mostra "Servidor offline" com tudo no ar] → Publicar a API antes e conferir `/players`; ao voltar atrás, o site primeiro.
- [Uma falha de rede de quem visita parece queda do servidor] → Aceito: sem rede, jogar online também não funciona. Corrige-se em 20 segundos.
- [Com pouca gente, "0 jogadores online" desanima] → É o pedido, e é honesto. Trocar o texto do zero depois é uma linha em `playersLabel`.
- [As consultas gastam o limite diário da API, dividido com as partidas] → Só com a página visível e uma por minuto; contas no design da API.
- [Em desenvolvimento, sem a API rodando, o botão fica desabilitado] → `README.md` e `apps/web/AGENTS.md` avisam.

## Migration Plan

1. Publicar e arquivar `add-online-map-match` e `add-map-match`.
2. Publicar a API com `/players` e conferi-la.
3. Publicar o site. Conferir o número com uma busca aberta em outro aparelho.

Voltar atrás: primeiro o site, depois a API. Não há dados para migrar.
