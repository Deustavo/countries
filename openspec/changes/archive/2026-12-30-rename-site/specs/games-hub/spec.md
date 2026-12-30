## ADDED Requirements

### Requirement: Nome e ícone do site
O site SHALL se chamar "Devorador de países". O nome MUST ser o título principal da página inicial e aparecer no título de todas as páginas na aba do navegador. O site MUST ter um ícone próprio.

#### Scenario: Página inicial
- **WHEN** o usuário abre a página inicial
- **THEN** o título principal e o título da aba são "Devorador de países"

#### Scenario: Página de um jogo
- **WHEN** o usuário abre o jogo "Bandeiras"
- **THEN** o título da aba é "Bandeiras — Devorador de países"

#### Scenario: Ícone na aba
- **WHEN** o navegador carrega qualquer página do site
- **THEN** a aba mostra o ícone do site
