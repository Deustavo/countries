# Proposal

## Why

Hoje só dá para jogar sozinho. Disputar com outra pessoa dá motivo para voltar ao site, e "Bandeiras do mundo" já tem perguntas e correção prontas para isso. O site não tem servidor: uma partida entre duas pessoas precisa de um que sorteie, corrija e conte o tempo.

## What Changes

- **Página inicial**: o cartão "Bandeiras do mundo" passa a ter "Jogar sozinho" (o "Jogar" de hoje, com a dificuldade e a engrenagem) e "Jogar online". O cartão "Países no mapa" não muda.
- **Fila com adversário aleatório**, em `/jogos/bandeiras/online`: a página abre já procurando, e a partida começa quando outra pessoa também procura. Sem cadastro e sem nomes.
- **Partida online**: dois jogadores, as mesmas 10 perguntas do nível médio, na mesma ordem, cada um no próprio ritmo. Acertar mais rápido vale mais pontos.
- **Cronômetro de 2 minutos** na tela. A partida acaba quando os dois terminam ou quando o tempo acaba.
- **Andamento do adversário**: a tela mostra só em qual pergunta ele está. Acertos e pontos dele só aparecem no resultado.
- **API de partidas**, num repositório separado (`countries-api`), com a mesma organização deste: `AGENTS.md`, OpenSpec, lint, testes e definição de pronto, mais regras de segurança que os agentes têm de seguir. Hospedada num plano gratuito.

Fora do escopo: partida por link ou código, revanche, mais de dois jogadores, escolher a dificuldade online, contas, ranking, histórico, conversa e o modo online de "Países no mapa". O nível é fixo no médio para todos ficarem na mesma fila.

## Capabilities

### New Capabilities

- `online-matchmaking`: entrar na fila, esperar, formar a dupla, cancelar, voltar depois de uma queda, e o que acontece quando a API não responde.
- `online-match`: a partida entre dois jogadores: perguntas, tempo, pontos, andamento do adversário, fim e resultado.
- `match-api`: o que a API garante a quem a usa: servidor como árbitro, validação, limites de uso, origem, privacidade e descarte dos dados.

### Modified Capabilities

- `games-hub`: o cartão de um jogo com modo online tem "Jogar sozinho" e "Jogar online".

## Impact

- **Repositório novo** `countries-api`, ao lado deste: API, testes, specs, `AGENTS.md` e verificação automática no GitHub.
- `libs/games/flag-quiz`: telas do modo online e o contrato das mensagens; a lógica pura existente passa a ser usada também pela API.
- `libs/ui`: componentes do cronômetro e do andamento do adversário.
- `apps/web`: rota nova, registro de jogos, cartão, endereço da API numa variável de ambiente e `AGENTS.md`.
- `apps/web-e2e`: nome novo do botão nos testes atuais e testes do modo online.
- **Serviço novo**: conta gratuita na Cloudflare, criada pelo usuário.
