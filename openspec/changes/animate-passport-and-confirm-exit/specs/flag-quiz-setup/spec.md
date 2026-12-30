# Spec Delta

## MODIFIED Requirements

### Requirement: Tela de configuração da rodada
O endereço `/jogos/bandeiras/configurar` SHALL mostrar a tela de configuração, preenchida com a última configuração salva. A partir dela, a rodada MUST começar somente quando o usuário acionar "Começar".

#### Scenario: Entrada no jogo
- **WHEN** o usuário abre `/jogos/bandeiras/configurar`
- **THEN** a tela mostra as opções de configuração e o botão "Começar", e nenhuma pergunta é exibida

#### Scenario: Começar a rodada
- **WHEN** o usuário aciona "Começar" com uma configuração válida
- **THEN** a folha da configuração desce e, depois, a primeira pergunta da rodada é exibida, com a barra de progresso zerada

#### Scenario: Sair pela configuração
- **WHEN** o usuário aciona o botão de fechar na tela de configuração
- **THEN** a folha desce, o site volta para a página inicial sem pedir confirmação, e as mudanças feitas sem acionar "Começar" não são salvas
