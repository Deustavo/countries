# games-hub Specification

## Purpose

Ponto de entrada do site: apresenta os jogos sobre países disponíveis e permite ao usuário iniciar qualquer um deles.

## Requirements

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome, descrição curta e ação para jogar. Nesta versão, o único jogo disponível MUST ser "Bandeiras".

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe o cartão do jogo "Bandeiras" com uma descrição e um botão "Jogar"

### Requirement: Navegação para o jogo
Acionar a ação de jogar de um cartão SHALL levar o usuário à página do jogo correspondente. No jogo "Bandeiras", a página MUST começar direto uma rodada, sem passar pela tela de configuração.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar" no cartão "Bandeiras"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a primeira pergunta de uma rodada com a última configuração salva

### Requirement: Idioma da interface
Todos os textos visíveis do site SHALL estar em português do Brasil.

#### Scenario: Textos em pt-BR
- **WHEN** o usuário navega pela página inicial e pelo jogo
- **THEN** rótulos, botões, mensagens de feedback e nomes de países aparecem em português do Brasil, e o documento declara `lang="pt-BR"`

### Requirement: Botão de configuração no cartão
O cartão de um jogo configurável SHALL ter, ao lado direito de "Jogar", um botão quadrado que mostra só uma engrenagem e leva à tela de configuração do jogo. O botão MUST ter nome acessível e a mesma altura de "Jogar".

#### Scenario: Dois botões no cartão
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Bandeiras" mostra "Jogar" e, à direita dele, na mesma linha, o botão quadrado com a engrenagem, sem texto visível

#### Scenario: Abrir a configuração
- **WHEN** o usuário aciona o botão da engrenagem no cartão "Bandeiras"
- **THEN** o site navega para `/jogos/bandeiras/configurar` e mostra a tela de configuração da rodada

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão da engrenagem
- **THEN** ele anuncia "Configurar Bandeiras"

### Requirement: Jogos anunciados
A página inicial SHALL exibir, depois dos jogos disponíveis, um cartão inativo para cada jogo anunciado que ainda não existe, com nome, descrição curta e o texto "Em breve". O cartão MUST NOT ter links nem botões. Nesta versão, o único jogo anunciado MUST ser "Países no mapa".

#### Scenario: Jogo que ainda não existe
- **WHEN** o usuário abre a página inicial
- **THEN** o último cartão da lista é "Países no mapa", com aparência mais discreta e o texto "Em breve", sem nada para acionar
