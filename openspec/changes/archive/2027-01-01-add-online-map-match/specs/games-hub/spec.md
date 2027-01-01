# Spec Delta

## MODIFIED Requirements

### Requirement: Jogar online no cartão
O cartão de um jogo com modo online SHALL ter o botão "Jogar online" abaixo de "Jogar sozinho", na largura toda, que leva à página do modo online daquele jogo. "Bandeiras do mundo" e "Países no mapa" MUST ter modo online.

#### Scenario: Botões do cartão de bandeiras
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Bandeiras do mundo" mostra "Jogar sozinho" com a engrenagem e, abaixo, "Jogar online"

#### Scenario: Botões do cartão do mapa
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Países no mapa" mostra "Jogar sozinho" com a engrenagem e, abaixo, "Jogar online"

#### Scenario: Abrir o modo online
- **WHEN** o usuário aciona "Jogar online"
- **THEN** o site navega para `/jogos/bandeiras/online`, no cartão de bandeiras, ou para `/jogos/mapa/online`, no do mapa

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão
- **THEN** ele anuncia "Jogar online Bandeiras do mundo" ou "Jogar online Países no mapa", sem dificuldade

#### Scenario: Cabe no cartão
- **WHEN** a página inicial é exibida em 320, 412 ou 1280 px de largura
- **THEN** os botões e a ilustração de cada cartão ficam inteiros, sem rolagem horizontal

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome e ação para jogar, sem descrição. Nesta versão, os jogos disponíveis MUST ser "Bandeiras do mundo" e "Países no mapa", nessa ordem.

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe os cartões "Bandeiras do mundo" e "Países no mapa", os dois com "Jogar sozinho" e "Jogar online", e sem texto de apoio

### Requirement: Navegação para o jogo
Acionar a ação de jogar sozinho de um cartão ("Jogar sozinho" ou, nos jogos sem modo online, "Jogar") SHALL levar o usuário à página do jogo correspondente. A página de cada jogo MUST começar direto uma rodada, sem passar pela tela de configuração.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar sozinho" no cartão "Bandeiras do mundo"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a primeira pergunta de uma rodada com a última configuração salva

#### Scenario: Usuário escolhe o jogo do mapa
- **WHEN** o usuário aciona "Jogar sozinho" no cartão "Países no mapa"
- **THEN** o site navega para `/jogos/mapa` e mostra a primeira pergunta de uma rodada com a última configuração salva desse jogo
