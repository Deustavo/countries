# Spec Delta

## MODIFIED Requirements

### Requirement: Navegação para o jogo
Acionar a ação de jogar de um cartão SHALL levar o usuário à página do jogo correspondente. No jogo "Bandeiras", a página MUST abrir na tela de configuração da rodada.

#### Scenario: Usuário escolhe o jogo de bandeiras
- **WHEN** o usuário aciona "Jogar" no cartão "Bandeiras"
- **THEN** o site navega para `/jogos/bandeiras` e mostra a tela de configuração da rodada, com o botão "Começar"
