# visual-identity Specification

## Purpose

Define a identidade de passaporte do site: a capa na página inicial, o papel nas telas de jogo, como as páginas se adaptam ao tamanho da tela e como a decoração convive com a leitura.

## Requirements

### Requirement: Capa na página inicial
A página inicial SHALL ter a aparência de uma capa de passaporte, com o cartão de cada jogo emoldurado e um brasão decorativo. No tema escuro, a capa MUST ser azul-marinho com textos dourados.

#### Scenario: Primeira visita
- **WHEN** um usuário sem tema guardado abre a página inicial
- **THEN** ele vê o fundo azul-marinho, os textos dourados e o cartão "Bandeiras" com moldura, brasão e as bandeiras de exemplo

### Requirement: Lista de jogos na página inicial
A página inicial SHALL mostrar os jogos em uma lista vertical abaixo do título, com um cartão compacto por jogo. Os elementos do cabeçalho MUST seguir as mesmas margens laterais do conteúdo.

#### Scenario: Página inicial no desktop
- **WHEN** a página inicial é exibida em uma tela de 1280 px de largura
- **THEN** o cartão "Bandeiras" fica abaixo do título, com ilustração, texto e botões na mesma linha

#### Scenario: Página inicial no celular
- **WHEN** a página inicial é exibida em uma tela de 412 px de largura
- **THEN** os botões do cartão ficam abaixo da ilustração e do texto

#### Scenario: Cabeçalho alinhado
- **WHEN** a página inicial é exibida em qualquer largura de tela
- **THEN** o nome do site começa na mesma margem do título e dos cartões, e o ícone do tema termina na borda direita dos cartões

### Requirement: Telas de jogo sobre papel
A configuração, a pergunta e o resultado SHALL ser exibidos sobre uma página de papel de passaporte. O papel MUST ter as mesmas cores nos dois temas.

#### Scenario: Papel nos dois temas
- **WHEN** o usuário abre o jogo no tema escuro e depois no claro
- **THEN** o papel é igual nos dois, e só o fundo em volta dele muda

### Requirement: Página dupla e página única
Em telas a partir de 768 px de largura, a pergunta e o resultado SHALL usar uma página dupla, com uma dobra no centro. Em telas menores, o conteúdo SHALL ficar em uma página única, sem dobra. Nenhuma tela MUST ter rolagem horizontal.

#### Scenario: Pergunta no desktop
- **WHEN** a pergunta é exibida em uma tela de 1280 px de largura
- **THEN** a bandeira fica na página esquerda, e o título e as opções ficam na direita

#### Scenario: Pergunta no celular
- **WHEN** a pergunta é exibida em uma tela de 412 px de largura
- **THEN** a bandeira, o título e as opções ficam em uma coluna, sem dobra e sem rolagem horizontal

#### Scenario: Tela estreita
- **WHEN** qualquer página do site é exibida em uma tela de 320 px de largura
- **THEN** nenhum conteúdo é cortado e não há rolagem horizontal

### Requirement: Decoração fora da leitura
Brasão, linhas do papel, dobra, carimbo e faixa de código SHALL ser decorativos: MUST NOT ser anunciados por leitores de tela, receber foco nem impedir cliques.

#### Scenario: Leitor de tela na pergunta
- **WHEN** um leitor de tela percorre a tela da pergunta
- **THEN** ele não anuncia a faixa de código nem as linhas do papel

#### Scenario: Informação do carimbo
- **WHEN** o carimbo aparece depois de uma resposta
- **THEN** o resultado e o país correto também estão disponíveis em texto acessível fora do carimbo
