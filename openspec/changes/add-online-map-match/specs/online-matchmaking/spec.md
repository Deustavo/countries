# Spec Delta

## MODIFIED Requirements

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
