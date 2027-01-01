# Spec Delta

## MODIFIED Requirements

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
