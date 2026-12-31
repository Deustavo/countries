# Spec Delta

## ADDED Requirements

### Requirement: Jogar online no cartão
O cartão de um jogo com modo online SHALL ter o botão "Jogar online" abaixo de "Jogar sozinho", na largura toda, que leva à página do modo online. Nesta versão, só "Bandeiras do mundo" MUST ter modo online.

#### Scenario: Botões do cartão de bandeiras
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Bandeiras do mundo" mostra "Jogar sozinho" com a engrenagem e, abaixo, "Jogar online"

#### Scenario: Abrir o modo online
- **WHEN** o usuário aciona "Jogar online"
- **THEN** o site navega para `/jogos/bandeiras/online`

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão
- **THEN** ele anuncia "Jogar online Bandeiras do mundo", sem dificuldade

#### Scenario: Cabe no cartão
- **WHEN** a página inicial é exibida em 320, 412 ou 1280 px de largura
- **THEN** os botões e a ilustração ficam inteiros no cartão, sem rolagem horizontal

## MODIFIED Requirements

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome e ação para jogar, sem descrição. Nesta versão, os jogos disponíveis MUST ser "Bandeiras do mundo" e "Países no mapa", nessa ordem.

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe os cartões "Bandeiras do mundo" e "Países no mapa", o primeiro com "Jogar sozinho" e "Jogar online", o segundo com "Jogar", e os dois sem texto de apoio

### Requirement: Navegação para o jogo
Acionar a ação de jogar sozinho de um cartão ("Jogar sozinho" ou, nos jogos sem modo online, "Jogar") SHALL levar o usuário à página do jogo correspondente. A página de cada jogo MUST começar direto uma rodada, sem passar pela tela de configuração.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar sozinho" no cartão "Bandeiras do mundo"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a primeira pergunta de uma rodada com a última configuração salva

#### Scenario: Usuário escolhe o jogo do mapa
- **WHEN** o usuário aciona "Jogar" no cartão "Países no mapa"
- **THEN** o site navega para `/jogos/mapa` e mostra a primeira pergunta de uma rodada com a última configuração salva desse jogo

### Requirement: Botão de configuração no cartão
O cartão de um jogo configurável SHALL ter, ao lado direito de "Jogar" (ou "Jogar sozinho"), um botão quadrado que mostra só uma engrenagem e leva à tela de configuração do jogo. O botão MUST ter nome acessível e a mesma altura do botão ao lado.

#### Scenario: Dois botões no cartão
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Bandeiras do mundo" mostra "Jogar sozinho" e, à direita dele, na mesma linha, o botão quadrado com a engrenagem, sem texto visível

#### Scenario: Abrir a configuração
- **WHEN** o usuário aciona o botão da engrenagem no cartão "Bandeiras do mundo"
- **THEN** o site navega para `/jogos/bandeiras/configurar` e mostra a tela de configuração da rodada

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão da engrenagem
- **THEN** ele anuncia "Configurar Bandeiras do mundo"

#### Scenario: Configurar o jogo do mapa
- **WHEN** o usuário aciona o botão da engrenagem no cartão "Países no mapa", anunciado como "Configurar Países no mapa"
- **THEN** o site navega para `/jogos/mapa/configurar`

### Requirement: Dificuldade no cartão
O botão "Jogar" de cada cartão, ou "Jogar sozinho" nos jogos com modo online, SHALL mostrar, numa segunda linha com fonte menor, a dificuldade da próxima rodada daquele jogo: "Fácil", "Médio", "Difícil" ou "Customizado". Sem nada guardado, MUST mostrar "Fácil". O texto MUST fazer parte da descrição acessível desse botão.

#### Scenario: Primeira visita
- **WHEN** o usuário sem nada guardado abre a página inicial
- **THEN** a segunda linha do botão é "Fácil"

#### Scenario: Depois de jogar em outro nível
- **WHEN** o usuário começa uma rodada no difícil e volta à página inicial, pelo jogo ou pelo navegador
- **THEN** a segunda linha do botão é "Difícil"

#### Scenario: Configuração editada
- **WHEN** o usuário começa uma rodada com opções editadas e volta à página inicial
- **THEN** a segunda linha do botão é "Customizado"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão "Jogar sozinho" com o nível fácil
- **THEN** ele anuncia "Jogar sozinho Bandeiras do mundo" e a descrição "Dificuldade: Fácil"

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível
- **THEN** a segunda linha do botão é "Fácil", sem erro

#### Scenario: Nada se move
- **WHEN** a página inicial termina de carregar e a dificuldade aparece
- **THEN** nenhum outro elemento do cartão muda de lugar, e o botão mantém o tamanho

#### Scenario: Dificuldades independentes
- **WHEN** o usuário começa uma rodada do mapa no difícil e nunca jogou o jogo de bandeiras
- **THEN** "Jogar" mostra "Difícil" no cartão "Países no mapa", e "Jogar sozinho" mostra "Fácil" no cartão "Bandeiras do mundo"
