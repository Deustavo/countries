## MODIFIED Requirements

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome, descrição curta e ação para jogar. Nesta versão, o único jogo disponível MUST ser "Bandeiras".

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe o cartão do jogo "Bandeiras" com uma descrição e um botão "Jogar"

## ADDED Requirements

### Requirement: Jogos anunciados
A página inicial SHALL exibir, depois dos jogos disponíveis, um cartão inativo para cada jogo anunciado que ainda não existe, com nome, descrição curta e o texto "Em breve". O cartão MUST NOT ter links nem botões. Nesta versão, o único jogo anunciado MUST ser "Países no mapa".

#### Scenario: Jogo que ainda não existe
- **WHEN** o usuário abre a página inicial
- **THEN** o último cartão da lista é "Países no mapa", com aparência mais discreta e o texto "Em breve", sem nada para acionar
