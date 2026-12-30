# games-hub Specification

## Purpose

Ponto de entrada do site: apresenta os jogos sobre países disponíveis e permite ao usuário iniciar qualquer um deles.

## Requirements

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome, descrição curta e ação para jogar. Nesta versão, o único jogo listado MUST ser "Bandeiras".

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe o cartão do jogo "Bandeiras" com uma descrição e um botão "Jogar"

### Requirement: Navegação para o jogo
Acionar a ação de jogar de um cartão SHALL levar o usuário à página do jogo correspondente. No jogo "Bandeiras", a página MUST abrir na tela de configuração da rodada.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar" no cartão "Bandeiras"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a tela de configuração da rodada, com o botão "Começar"

### Requirement: Idioma da interface
Todos os textos visíveis do site SHALL estar em português do Brasil.

#### Scenario: Textos em pt-BR
- **WHEN** o usuário navega pela página inicial e pelo jogo
- **THEN** rótulos, botões, mensagens de feedback e nomes de países aparecem em português do Brasil, e o documento declara `lang="pt-BR"`
