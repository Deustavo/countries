# games-hub Specification

## Purpose

Ponto de entrada do site: apresenta os jogos sobre países disponíveis e permite ao usuário iniciar qualquer um deles.

## Requirements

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

### Requirement: Idioma da interface
Todos os textos visíveis do site SHALL estar em português do Brasil.

#### Scenario: Textos em pt-BR
- **WHEN** o usuário navega pela página inicial e pelo jogo
- **THEN** rótulos, botões, mensagens de feedback e nomes de países aparecem em português do Brasil, e o documento declara `lang="pt-BR"`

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

### Requirement: Jogos anunciados
A página inicial SHALL exibir, depois dos jogos disponíveis, um cartão inativo para cada jogo anunciado que ainda não existe, com nome, descrição curta e o texto "Em breve". O cartão MUST NOT ter links nem botões. Nesta versão, nenhum jogo MUST estar anunciado.

#### Scenario: Nenhum jogo anunciado
- **WHEN** o usuário abre a página inicial
- **THEN** nenhum cartão mostra "Em breve"

#### Scenario: Jogo que ainda não existe
- **WHEN** um jogo é registrado como anunciado
- **THEN** ele aparece por último na lista, com aparência mais discreta e o texto "Em breve", sem nada para acionar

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

### Requirement: Mapa-múndi no cartão do mapa
A ilustração do cartão "Países no mapa" SHALL ser um mapa-múndi com os continentes reconhecíveis e os países em cores diferentes, no lugar do ícone de mapa. Ela MUST ser decorativa para leitores de tela e legível nos dois temas.

#### Scenario: Página inicial
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Países no mapa" mostra o mapa-múndi inteiro, sem cortes, sobre o brasão

#### Scenario: Tela estreita
- **WHEN** a página inicial é exibida em 320 px de largura
- **THEN** o mapa-múndi cabe no cartão, sem rolagem horizontal

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela percorre o cartão
- **THEN** ele não anuncia a ilustração

### Requirement: Jogar online no cartão
O cartão de um jogo com modo online SHALL ter o botão "Jogar online" abaixo de "Jogar sozinho", na largura toda, que leva à página do modo online daquele jogo. O botão MUST ter uma segunda linha, com fonte menor, que mostra os jogadores online daquele jogo ou "Servidor offline". Com o servidor offline, ele MUST ficar desabilitado. "Bandeiras do mundo" e "Países no mapa" MUST ter modo online.

#### Scenario: Botões do cartão de bandeiras
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Bandeiras do mundo" mostra "Jogar sozinho" com a engrenagem e, abaixo, "Jogar online"

#### Scenario: Botões do cartão do mapa
- **WHEN** o usuário abre a página inicial
- **THEN** o cartão "Países no mapa" mostra "Jogar sozinho" com a engrenagem e, abaixo, "Jogar online"

#### Scenario: Abrir o modo online
- **WHEN** o usuário aciona "Jogar online" com o servidor no ar
- **THEN** o site navega para `/jogos/bandeiras/online`, no cartão de bandeiras, ou para `/jogos/mapa/online`, no do mapa

#### Scenario: Jogadores online
- **WHEN** o servidor responde que há 12 pessoas nas bandeiras e 1 no mapa
- **THEN** a segunda linha é "12 jogadores online" no cartão de bandeiras e "1 jogador online" no do mapa

#### Scenario: Servidor offline
- **WHEN** o servidor não responde
- **THEN** os dois botões mostram "Jogar online" e, embaixo, "Servidor offline", com aparência de desabilitado, e acioná-los por toque, clique ou teclado não faz nada

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão com 12 pessoas online nas bandeiras
- **THEN** ele anuncia "Jogar online Bandeiras do mundo" e a descrição "12 jogadores online"

#### Scenario: Leitor de tela com o servidor offline
- **WHEN** um leitor de tela chega ao botão com o servidor offline
- **THEN** ele anuncia "Jogar online Bandeiras do mundo", que está desabilitado, e a descrição "Servidor offline"

#### Scenario: Nada se move
- **WHEN** a segunda linha aparece ou muda
- **THEN** o botão mantém o tamanho, e nenhum outro elemento do cartão muda de lugar

#### Scenario: Cabe no cartão
- **WHEN** a página inicial é exibida em 320, 412 ou 1280 px de largura
- **THEN** os botões e a ilustração de cada cartão ficam inteiros, sem rolagem horizontal, com a segunda linha numa linha só
