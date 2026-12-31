## ADDED Requirements

### Requirement: Configurações básicas e avançadas
A configuração SHALL mostrar sempre as opções básicas, nesta ordem: dificuldade, tipos de pergunta e tamanho da rodada. Depois delas, a seção recolhível "Configurações avançadas" SHALL reunir, nesta ordem: continentes, "Só países soberanos", tentativas e "Escolher bandeiras". A seção MUST começar fechada, exceto quando a configuração aberta tem menos de 4 bandeiras no conjunto. Abrir ou fechar a seção MUST NOT mudar a configuração.

#### Scenario: Entrada na configuração
- **WHEN** o usuário abre a configuração com bandeiras suficientes no conjunto
- **THEN** dificuldade, tipos de pergunta e tamanho da rodada estão visíveis, e "Configurações avançadas" está fechada

#### Scenario: Abrir as avançadas
- **WHEN** o usuário aciona "Configurações avançadas"
- **THEN** a seção abre com continentes, soberania, tentativas e "Escolher bandeiras", e a página rola até o título dela ficar no topo da tela, ou até o fim da página, se ela acabar antes

#### Scenario: Fechar e reabrir
- **WHEN** o usuário desmarca a Europa, fecha as avançadas e abre de novo
- **THEN** a Europa continua desmarcada, e o rodapé conta as bandeiras sem ela o tempo todo

#### Scenario: Bandeiras insuficientes ao abrir
- **WHEN** a configuração abre com menos de 4 bandeiras no conjunto
- **THEN** "Configurações avançadas" já está aberta, com os controles que resolvem o aviso do rodapé
