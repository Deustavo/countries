## ADDED Requirements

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
