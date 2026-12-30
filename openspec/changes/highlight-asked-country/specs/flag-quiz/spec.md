## ADDED Requirements

### Requirement: Destaque do nome perguntado
Em "Escolher a bandeira", o nome do país SHALL ser o maior texto da tela, centralizado na sua área, no celular e no desktop. O tamanho SHALL se ajustar à largura disponível, e nenhuma palavra MUST ser cortada ou dividida entre linhas.

#### Scenario: Nome curto
- **WHEN** a pergunta pede a bandeira do Peru, em uma tela de 390 ou 1280 px de largura
- **THEN** o nome aparece em uma linha, com pelo menos o dobro do tamanho do título da pergunta

#### Scenario: Nome longo
- **WHEN** a pergunta pede a bandeira da República Democrática do Congo em uma tela de 320 px de largura
- **THEN** o nome quebra só entre as palavras, continua maior que o título e não cria rolagem horizontal
