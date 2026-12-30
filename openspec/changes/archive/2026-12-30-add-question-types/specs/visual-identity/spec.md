# Spec Delta

## MODIFIED Requirements

### Requirement: Página dupla e página única
Em telas a partir de 768 px de largura, a pergunta e o resultado SHALL usar uma página dupla, com uma dobra no centro. Em telas menores, o conteúdo SHALL ficar em uma página única, sem dobra. Nenhuma tela MUST ter rolagem horizontal.

#### Scenario: Pergunta no desktop
- **WHEN** uma pergunta de "Escolher o país" ou "Escrever o nome" é exibida em uma tela de 1280 px de largura
- **THEN** a bandeira fica na página esquerda, e o título e as opções, ou o campo de texto, ficam na direita

#### Scenario: Escolher a bandeira no desktop
- **WHEN** uma pergunta de "Escolher a bandeira" é exibida em uma tela de 1280 px de largura
- **THEN** o nome do país fica na página esquerda, e o título e as 4 bandeiras, em duas linhas de duas, ficam na direita

#### Scenario: Ligar os pares no desktop
- **WHEN** uma pergunta de "Ligar os pares" é exibida em uma tela de 1280 px de largura
- **THEN** a coluna de bandeiras fica na página esquerda, e a coluna de nomes, na direita

#### Scenario: Pergunta no celular
- **WHEN** uma pergunta de "Escolher o país" ou "Escrever o nome" é exibida em uma tela de 412 px de largura
- **THEN** a bandeira, o título e as opções, ou o campo de texto, ficam em uma coluna, sem dobra e sem rolagem horizontal

#### Scenario: Ligar os pares no celular
- **WHEN** uma pergunta de "Ligar os pares" é exibida em uma tela de 412 px de largura
- **THEN** as bandeiras e os nomes ficam em duas colunas lado a lado, sem dobra e sem rolagem horizontal

#### Scenario: Tela estreita
- **WHEN** qualquer página do site é exibida em uma tela de 320 px de largura
- **THEN** nenhum conteúdo é cortado e não há rolagem horizontal
