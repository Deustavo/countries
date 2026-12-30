## ADDED Requirements

### Requirement: Aviso de mais conteúdo para rolar
A configuração SHALL mostrar um aviso visual, com uma seta na direção da rolagem, enquanto houver itens fora da área visível: no topo da tela, se houver itens acima, e logo acima do rodapé, se houver itens abaixo. O aviso MUST NOT capturar cliques, ser lido por leitores de tela, mover o conteúdo nem cobrir o controle que recebe o foco pelo teclado.

#### Scenario: Início da página
- **WHEN** a configuração não cabe na tela e a página está no topo
- **THEN** só o aviso de baixo aparece

#### Scenario: Meio da página
- **WHEN** há itens escondidos acima e abaixo
- **THEN** os dois avisos aparecem

#### Scenario: Fim da página
- **WHEN** o usuário rola até o fim da configuração
- **THEN** só o aviso de cima aparece

#### Scenario: Tudo cabe na tela
- **WHEN** a configuração cabe inteira na tela
- **THEN** nenhum aviso aparece

#### Scenario: Conteúdo que cresce
- **WHEN** o usuário abre "Escolher bandeiras" e a lista passa da área visível
- **THEN** o aviso de baixo aparece
