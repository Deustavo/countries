# games-hub Specification

## Purpose

Ponto de entrada do site: apresenta os jogos sobre países disponíveis e permite ao usuário iniciar qualquer um deles.

## Requirements

### Requirement: Listagem de jogos disponíveis
A página inicial SHALL exibir um cartão para cada jogo disponível, com nome e ação para jogar, sem descrição. Nesta versão, o único jogo disponível MUST ser "Bandeiras do mundo".

#### Scenario: Usuário abre a página inicial
- **WHEN** o usuário acessa a raiz do site (`/`)
- **THEN** a página exibe o cartão do jogo "Bandeiras do mundo" com um botão "Jogar" e sem texto de apoio

### Requirement: Navegação para o jogo
Acionar a ação de jogar de um cartão SHALL levar o usuário à página do jogo correspondente. No jogo "Bandeiras do mundo", a página MUST começar direto uma rodada, sem passar pela tela de configuração.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar" no cartão "Bandeiras do mundo"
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
- **THEN** o cartão "Bandeiras do mundo" mostra "Jogar" e, à direita dele, na mesma linha, o botão quadrado com a engrenagem, sem texto visível

#### Scenario: Abrir a configuração
- **WHEN** o usuário aciona o botão da engrenagem no cartão "Bandeiras do mundo"
- **THEN** o site navega para `/jogos/bandeiras/configurar` e mostra a tela de configuração da rodada

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão da engrenagem
- **THEN** ele anuncia "Configurar Bandeiras do mundo"

### Requirement: Jogos anunciados
A página inicial SHALL exibir, depois dos jogos disponíveis, um cartão inativo para cada jogo anunciado que ainda não existe, com nome, descrição curta e o texto "Em breve". O cartão MUST NOT ter links nem botões. Nesta versão, o único jogo anunciado MUST ser "Países no mapa".

#### Scenario: Jogo que ainda não existe
- **WHEN** o usuário abre a página inicial
- **THEN** o último cartão da lista é "Países no mapa", com aparência mais discreta e o texto "Em breve", sem nada para acionar

### Requirement: Dificuldade no cartão
O botão "Jogar" do cartão "Bandeiras do mundo" SHALL mostrar, numa segunda linha com fonte menor, a dificuldade da próxima rodada: "Fácil", "Médio", "Difícil" ou "Customizado". Sem nada guardado, MUST mostrar "Fácil". O texto MUST fazer parte da descrição acessível de "Jogar".

#### Scenario: Primeira visita
- **WHEN** o usuário sem nada guardado abre a página inicial
- **THEN** a segunda linha de "Jogar" é "Fácil"

#### Scenario: Depois de jogar em outro nível
- **WHEN** o usuário começa uma rodada no difícil e volta à página inicial, pelo jogo ou pelo navegador
- **THEN** a segunda linha de "Jogar" é "Difícil"

#### Scenario: Configuração editada
- **WHEN** o usuário começa uma rodada com opções editadas e volta à página inicial
- **THEN** a segunda linha de "Jogar" é "Customizado"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão "Jogar" com o nível fácil
- **THEN** ele anuncia "Jogar Bandeiras do mundo" e a descrição "Dificuldade: Fácil"

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível
- **THEN** a segunda linha de "Jogar" é "Fácil", sem erro

#### Scenario: Nada se move
- **WHEN** a página inicial termina de carregar e a dificuldade aparece
- **THEN** nenhum outro elemento do cartão muda de lugar, e o botão mantém o tamanho

### Requirement: Nome e ícone do site
O site SHALL se chamar "Devorador de países". O nome MUST ser o título principal da página inicial e aparecer no título de todas as páginas na aba do navegador. O site MUST ter um ícone próprio.

#### Scenario: Página inicial
- **WHEN** o usuário abre a página inicial
- **THEN** o título principal e o título da aba são "Devorador de países"

#### Scenario: Página de um jogo
- **WHEN** o usuário abre o jogo "Bandeiras do mundo"
- **THEN** o título da aba é "Bandeiras do mundo — Devorador de países"

#### Scenario: Ícone na aba
- **WHEN** o navegador carrega qualquer página do site
- **THEN** a aba mostra o ícone do site
