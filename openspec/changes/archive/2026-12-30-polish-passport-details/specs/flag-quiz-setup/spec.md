# Spec Delta

## ADDED Requirements

### Requirement: Foco visível acima do rodapé
O rodapé fixo da configuração MUST NOT cobrir o controle que recebe o foco pelo teclado.

#### Scenario: Percorrer a lista de bandeiras
- **WHEN** o usuário abre "Escolher bandeiras" e avança com Tab por ela
- **THEN** cada controle com foco aparece inteiro acima do rodapé
