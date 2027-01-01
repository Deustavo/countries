# online-matchmaking Specification

## Purpose

Junta duas pessoas que querem jogar online ao mesmo tempo, sem cadastro nem convite, e as mantém na partida mesmo depois de uma queda de conexão.

## Requirements

### Requirement: Entrar na fila
A página online de cada jogo (`/jogos/bandeiras/online` ou `/jogos/mapa/online`) SHALL pôr o jogador na fila desse jogo assim que abre, sem outra ação. A espera MUST mostrar "Procurando adversário", há quanto tempo procura, o resumo das regras do jogo e "Cancelar".

#### Scenario: Jogar online
- **WHEN** o usuário aciona "Jogar online" na página inicial
- **THEN** a página abre já procurando adversário, com o tempo de espera e "Cancelar"

#### Scenario: Regras das bandeiras
- **WHEN** a página `/jogos/bandeiras/online` procura adversário
- **THEN** o resumo diz 10 perguntas, 2 minutos e países soberanos do nível médio

#### Scenario: Regras do mapa
- **WHEN** a página `/jogos/mapa/online` procura adversário
- **THEN** o resumo diz 10 países, 2 minutos, 3 tentativas por país e países soberanos do nível médio

#### Scenario: Leitor de tela
- **WHEN** o tempo de espera avança
- **THEN** o leitor de tela não anuncia cada segundo, só as mudanças de situação

### Requirement: Formar a dupla
A API SHALL juntar os jogadores que esperam pelo mesmo jogo, dois a dois, por ordem de chegada. Um jogador MUST NOT ficar em duas partidas pela mesma busca, nem ser juntado a quem procura outro jogo.

#### Scenario: Segunda pessoa busca
- **WHEN** uma pessoa espera e outra entra na fila do mesmo jogo
- **THEN** as duas veem "Adversário encontrado"

#### Scenario: Jogos diferentes
- **WHEN** uma pessoa procura no mapa e outra procura nas bandeiras
- **THEN** as duas continuam esperando, cada uma na sua fila

#### Scenario: Número ímpar
- **WHEN** três pessoas entram na fila do mesmo jogo, uma depois da outra
- **THEN** as duas primeiras jogam entre si, e a terceira continua esperando

#### Scenario: Quem desistiu não conta
- **WHEN** uma pessoa cancela ou fecha a página, e depois outra entra na fila do mesmo jogo
- **THEN** a segunda fica esperando, sem adversário

### Requirement: Começo da partida
Com os dois jogadores conectados, a partida SHALL começar depois de uma contagem de 3 segundos, igual para os dois.

#### Scenario: Contagem
- **WHEN** a dupla é formada e os dois se conectam
- **THEN** os dois veem a contagem, e depois a primeira pergunta com o cronômetro em 2:00

#### Scenario: Adversário some antes do começo
- **WHEN** um dos dois sai durante a contagem, ou não se conecta em 10 segundos
- **THEN** a partida é desfeita, e quem ficou volta sozinho à busca, na frente da fila

### Requirement: Espera longa
Depois de 1 minuto sem adversário, a tela SHALL oferecer também "Jogar sozinho", que leva ao mesmo jogo, sem parar a busca. Depois de 5 minutos, a busca MUST parar.

#### Scenario: Um minuto
- **WHEN** passa 1 minuto sem adversário
- **THEN** a tela diz que há pouca gente agora e mostra "Jogar sozinho", e a busca continua

#### Scenario: Cinco minutos
- **WHEN** passam 5 minutos sem adversário
- **THEN** a tela diz que ninguém apareceu e mostra "Procurar de novo" e "Jogar sozinho"

#### Scenario: Jogar sozinho no mapa
- **WHEN** o jogador aciona "Jogar sozinho" na espera de `/jogos/mapa/online`
- **THEN** o site sai da fila e abre `/jogos/mapa`

### Requirement: Volta depois de uma queda
Quem perder a conexão durante a partida SHALL voltar sozinho a ela, na mesma pergunta e com as mesmas respostas. O cronômetro MUST NOT parar.

#### Scenario: Conexão cai e volta
- **WHEN** a conexão de um jogador cai na pergunta 4 e volta 5 segundos depois
- **THEN** a tela avisa "Reconectando" e volta à pergunta 4, com 5 segundos a menos no cronômetro

#### Scenario: Página recarregada
- **WHEN** o jogador recarrega a página durante a partida, na mesma aba
- **THEN** ele volta à partida, sem passar pela fila

#### Scenario: Partida acabou durante a queda
- **WHEN** a conexão volta logo depois do fim da partida
- **THEN** a tela mostra o resultado

#### Scenario: Queda na fila
- **WHEN** a conexão cai durante a espera
- **THEN** a página volta a procurar sozinha, no fim da fila

### Requirement: Cancelar e abandonar
Durante a partida, sair SHALL pedir confirmação e avisar que o adversário vence. Antes dela, sair MUST ser direto.

#### Scenario: Cancelar a busca
- **WHEN** o jogador aciona "Cancelar" na espera
- **THEN** ele sai da fila e volta à página inicial

#### Scenario: Abandonar a partida
- **WHEN** um jogador confirma que quer abandonar
- **THEN** ele volta à página inicial, e o outro vê na hora o resultado, com a vitória e o motivo

### Requirement: Modo online indisponível
Quando a API não responde, recusa por excesso de uso ou não está configurada, a página SHALL dizer que o modo online está indisponível e oferecer jogar sozinho. O resto do site MUST continuar funcionando.

#### Scenario: API fora do ar
- **WHEN** a página abre e a API não responde em 10 segundos
- **THEN** a tela mostra o aviso, "Tentar de novo" e "Jogar sozinho"

#### Scenario: Versão antiga da página
- **WHEN** a página aberta usa uma versão do contrato que a API não aceita mais
- **THEN** a tela pede para recarregar a página
