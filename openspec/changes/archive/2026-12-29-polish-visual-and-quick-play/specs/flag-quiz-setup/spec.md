# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Configuração antes da rodada`
- TO: `### Requirement: Tela de configuração da rodada`

## MODIFIED Requirements

### Requirement: Tela de configuração da rodada
O endereço `/jogos/bandeiras/configurar` SHALL mostrar a tela de configuração, preenchida com a última configuração salva. A partir dela, a rodada MUST começar somente quando o usuário acionar "Começar".

#### Scenario: Entrada no jogo
- **WHEN** o usuário abre `/jogos/bandeiras/configurar`
- **THEN** a tela mostra as opções de configuração e o botão "Começar", e nenhuma pergunta é exibida

#### Scenario: Começar a rodada
- **WHEN** o usuário aciona "Começar" com uma configuração válida
- **THEN** a primeira pergunta da rodada é exibida, com a barra de progresso zerada

#### Scenario: Sair pela configuração
- **WHEN** o usuário aciona o botão de fechar na tela de configuração
- **THEN** o site volta para a página inicial, e as mudanças feitas sem acionar "Começar" não são salvas

## ADDED Requirements

### Requirement: Rodada direta com a última configuração
O endereço `/jogos/bandeiras` SHALL começar uma rodada direto, com a última configuração salva no navegador. Sem configuração salva, ou se ela não puder ser lida, a rodada MUST usar a configuração padrão.

#### Scenario: Com configuração salva
- **WHEN** o usuário já começou uma rodada só com a Europa e tamanho 5, volta à página inicial e aciona "Jogar"
- **THEN** uma nova rodada de 5 perguntas começa, só com bandeiras da Europa, sem mostrar a tela de configuração

#### Scenario: Primeira visita
- **WHEN** o usuário sem configuração salva abre `/jogos/bandeiras`
- **THEN** uma rodada de 10 perguntas começa com o catálogo completo

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível e o usuário abre `/jogos/bandeiras`
- **THEN** a rodada começa com a configuração padrão, sem erro

#### Scenario: Configuração salva insuficiente
- **WHEN** a configuração salva resulta em menos de 4 bandeiras
- **THEN** a tela de configuração aparece no lugar da rodada, com a mensagem "Selecione pelo menos 4 bandeiras para começar"

### Requirement: Lista de bandeiras recolhível
A lista "Escolher bandeiras" SHALL ser uma seção recolhível, fechada ao entrar na configuração, com o comportamento padrão das seções recolhíveis do site. Fechar a lista MUST NOT perder a busca nem as exclusões.

#### Scenario: Abrir e fechar com animação
- **WHEN** o usuário aciona "Escolher bandeiras" para abrir e depois para fechar
- **THEN** a lista abre e fecha com animação

#### Scenario: Reabrir
- **WHEN** o usuário busca "bra", desmarca o Brasil, fecha a lista e abre de novo
- **THEN** a busca "bra" continua preenchida e o Brasil continua desmarcado
