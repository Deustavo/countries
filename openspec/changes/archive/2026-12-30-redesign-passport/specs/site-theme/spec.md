# Spec Delta

## ADDED Requirements

### Requirement: Textos legíveis na capa e no papel
Nos dois temas, os textos de conteúdo e de controles ativos SHALL ter contraste de pelo menos 4.5:1 com o fundo, tanto na capa quanto sobre o papel, e os estados de acerto e erro SHALL continuar distinguíveis.

#### Scenario: Feedback no tema escuro
- **WHEN** o usuário responde a uma pergunta no tema escuro
- **THEN** a mensagem, o ícone de acerto ou erro e as opções destacadas são legíveis, com contraste de pelo menos 4.5:1

#### Scenario: Página inicial no tema claro
- **WHEN** o usuário escolhe o tema claro na página inicial
- **THEN** a capa fica clara, com textos azul-marinho e contraste de pelo menos 4.5:1

#### Scenario: Texto sobre o papel
- **WHEN** um texto é exibido sobre qualquer trecho do degradê do papel
- **THEN** o contraste é de pelo menos 4.5:1 com o trecho em que ele está

## REMOVED Requirements

### Requirement: Legibilidade nos dois temas
**Reason**: Exigia que o tema claro mantivesse as cores anteriores ao tema escuro, o que a nova identidade substitui.
**Migration**: O contraste mínimo e a distinção entre acerto e erro continuam valendo em "Textos legíveis na capa e no papel".
