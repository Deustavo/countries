# flag-quiz

## MODIFIED Requirements

### Requirement: Pergunta de múltipla escolha
A pergunta "Escolher o país" SHALL exibir uma bandeira e 4 opções com nomes de países, exatamente uma correta, em ordem aleatória. As opções incorretas MUST ser distintas entre si e da correta, MUST vir só do conjunto configurado e SHALL vir preferencialmente da mesma região da resposta. Bandeiras parecidas SHALL seguir a separação definida em `flag-lookalikes`.

#### Scenario: Opções exibidas
- **WHEN** uma pergunta "Escolher o país" é exibida
- **THEN** a tela mostra uma bandeira e 4 nomes de países diferentes, dos quais apenas um corresponde à bandeira

#### Scenario: Posição da resposta varia
- **WHEN** várias perguntas são exibidas
- **THEN** a opção correta não fica sempre na mesma posição

#### Scenario: Distratores só do conjunto
- **WHEN** o conjunto configurado tem só bandeiras da Oceania
- **THEN** as 4 opções de cada pergunta são de países e territórios da Oceania

#### Scenario: Conjunto mínimo
- **WHEN** o conjunto configurado tem exatamente 4 bandeiras
- **THEN** cada pergunta mostra essas 4 bandeiras como opções

#### Scenario: Bandeira parecida com a resposta
- **WHEN** a resposta é a Romênia e o conjunto configurado tem países de sobra
- **THEN** o Chade não está entre as opções
