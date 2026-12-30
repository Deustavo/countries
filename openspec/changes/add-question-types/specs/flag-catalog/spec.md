# Spec Delta

## ADDED Requirements

### Requirement: Outros nomes aceitos
Uma entrada do catálogo SHALL poder ter outros nomes comuns em português, além do nome principal. Desconsiderando maiúsculas, acentos e pontuação, um outro nome MUST NOT ser igual ao nome principal ou a outro nome de nenhuma entrada.

#### Scenario: País com mais de um nome
- **WHEN** as entradas dos Países Baixos, dos Estados Unidos e da Tchéquia são inspecionadas
- **THEN** elas trazem, entre os outros nomes, "Holanda", "EUA" e "República Tcheca"

#### Scenario: Nome que serve a dois países
- **WHEN** alguém tenta gerar o catálogo com "Irlanda" como outro nome da Irlanda do Norte
- **THEN** a geração falha e informa o nome e as duas entradas em conflito

#### Scenario: País sem outro nome
- **WHEN** a entrada do Brasil é inspecionada
- **THEN** ela continua válida sem nenhum outro nome
