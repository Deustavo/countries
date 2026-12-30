# Spec Delta

## MODIFIED Requirements

### Requirement: Navegação para o jogo
Acionar a ação de jogar de um cartão SHALL levar o usuário à página do jogo correspondente. No jogo "Bandeiras", a página MUST começar direto uma rodada, sem passar pela tela de configuração.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar" no cartão "Bandeiras"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a primeira pergunta de uma rodada com a última configuração salva

## ADDED Requirements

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
