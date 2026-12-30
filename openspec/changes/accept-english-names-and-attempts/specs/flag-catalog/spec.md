# Spec Delta

## ADDED Requirements

### Requirement: Nomes em inglês
Toda entrada do catálogo SHALL aceitar o nome comum do país ou território em inglês, como nome principal ou como um dos outros nomes. Quando houver mais de um nome comum em inglês, a entrada SHALL poder aceitar todos.

#### Scenario: Nome diferente do português
- **WHEN** as entradas da Alemanha, do Brasil e da Escócia são inspecionadas
- **THEN** elas trazem, entre os outros nomes, "Germany", "Brazil" e "Scotland"

#### Scenario: Mais de um nome em inglês
- **WHEN** as entradas dos Estados Unidos e da Tchéquia são inspecionadas
- **THEN** elas trazem "United States" e "USA", e "Czechia" e "Czech Republic"

#### Scenario: Nome igual nos dois idiomas
- **WHEN** a entrada da Argentina é inspecionada
- **THEN** "Argentina" não aparece repetido entre os outros nomes

#### Scenario: Entrada sem nome em inglês na fonte
- **WHEN** alguém tenta gerar o catálogo com uma entrada que não tem nenhum nome em inglês
- **THEN** a geração falha e informa o código da entrada

## MODIFIED Requirements

### Requirement: Outros nomes aceitos
Uma entrada do catálogo SHALL poder ter outros nomes comuns em português ou em inglês, além do nome principal. Desconsiderando maiúsculas, acentos e pontuação, um outro nome MUST NOT ser igual ao nome principal ou a outro nome de nenhuma entrada.

#### Scenario: País com mais de um nome
- **WHEN** as entradas dos Países Baixos, dos Estados Unidos e da Tchéquia são inspecionadas
- **THEN** elas trazem, entre os outros nomes, "Holanda", "EUA" e "República Tcheca"

#### Scenario: Nome que serve a dois países
- **WHEN** alguém tenta gerar o catálogo com "Irlanda" como outro nome da Irlanda do Norte
- **THEN** a geração falha e informa o nome e as duas entradas em conflito

#### Scenario: País sem outro nome
- **WHEN** a entrada da Argentina é inspecionada
- **THEN** ela continua válida sem nenhum outro nome
