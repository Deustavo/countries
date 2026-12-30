# disclosure Specification

## Purpose

Define o comportamento padrão das seções recolhíveis do site: um título acionável que mostra ou esconde um conteúdo, com animação, e que funciona com teclado e leitor de tela.

## Requirements

### Requirement: Abrir e fechar a seção
Uma seção recolhível SHALL ter um título acionável que alterna entre aberta e fechada, e um indicador visual do estado. Por padrão, ela MUST começar fechada.

#### Scenario: Abrir
- **WHEN** o usuário aciona o título de uma seção fechada
- **THEN** o conteúdo aparece logo abaixo do título e o indicador muda para "aberta"

#### Scenario: Fechar
- **WHEN** o usuário aciona o título de uma seção aberta
- **THEN** o conteúdo é escondido e o indicador volta para "fechada"

### Requirement: Animação por padrão
Toda seção recolhível SHALL animar a altura do conteúdo ao abrir e ao fechar, sem que a tela que a usa precise pedir. Os elementos abaixo dela MUST acompanhar a animação, sem salto.

#### Scenario: Animação ao abrir
- **WHEN** o usuário abre a seção
- **THEN** a altura do conteúdo cresce de forma contínua até a altura total

#### Scenario: Animação ao fechar
- **WHEN** o usuário fecha a seção
- **THEN** a altura do conteúdo diminui de forma contínua até zero, e o conteúdo continua visível enquanto isso

#### Scenario: Acionar durante a animação
- **WHEN** o usuário aciona o título antes de a animação terminar
- **THEN** a animação se inverte a partir da altura atual, e a seção termina no último estado pedido

### Requirement: Movimento reduzido
Quando o sistema do usuário pede movimento reduzido, a seção MUST abrir e fechar imediatamente, sem animação.

#### Scenario: Preferência ativa
- **WHEN** o usuário com movimento reduzido ativado aciona o título
- **THEN** o conteúdo aparece ou some de uma vez

### Requirement: Acessibilidade da seção recolhível
O título SHALL ser operável por teclado e anunciar se a seção está aberta ou fechada. O conteúdo de uma seção fechada MUST NOT receber foco nem ser lido por leitores de tela.

#### Scenario: Teclado
- **WHEN** o foco está no título e o usuário aperta Enter ou Espaço
- **THEN** a seção alterna de estado e o foco continua no título

#### Scenario: Conteúdo fechado fora da navegação
- **WHEN** a seção está fechada, inclusive depois de já ter sido aberta, e o usuário aperta Tab a partir do título
- **THEN** o foco vai para o próximo controle fora da seção

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao título
- **THEN** ele anuncia o nome da seção e se ela está expandida ou recolhida

### Requirement: Rolagem opcional ao abrir
Uma seção recolhível SHALL poder ser configurada para rolar a página, ao ser aberta pelo usuário, até o título ficar no topo da tela. Por padrão, ela MUST NOT rolar a página. A rolagem MUST ser imediata quando o sistema pede movimento reduzido.

#### Scenario: Abrir com a rolagem ligada
- **WHEN** o usuário abre uma seção com a rolagem ligada
- **THEN** ao fim da abertura, a página rola suavemente até o título ficar no topo da tela, e o foco não muda

#### Scenario: Fechar
- **WHEN** o usuário fecha a seção, inclusive antes de a abertura terminar
- **THEN** a página não rola até ela

#### Scenario: Foco já no conteúdo
- **WHEN** o foco entra no conteúdo antes de a abertura terminar
- **THEN** a página não rola de volta ao título
