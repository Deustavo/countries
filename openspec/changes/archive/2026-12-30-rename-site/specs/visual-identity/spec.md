## MODIFIED Requirements

### Requirement: Lista de jogos na página inicial
A página inicial SHALL mostrar os jogos em uma grade abaixo do título, com um cartão quadrado por jogo e, de cima para baixo, a ilustração, o texto e os botões. Quando o conteúdo não couber no quadrado, o cartão MUST crescer na altura, sem cortar nada. O cabeçalho MUST ter o título, com o nome do site, e o botão de tema, e seguir as mesmas margens laterais do conteúdo.

#### Scenario: Página inicial no desktop
- **WHEN** a página inicial é exibida em uma tela de 1280 px de largura
- **THEN** os cartões são quadrados e ficam abaixo do título, dois por linha, com os botões embaixo do texto

#### Scenario: Página inicial no celular
- **WHEN** a página inicial é exibida em uma tela de 412 px de largura
- **THEN** os cartões são quadrados e ficam um por linha, com os botões embaixo do texto

#### Scenario: Tela muito estreita
- **WHEN** a página inicial é exibida em uma tela de 320 px de largura
- **THEN** a ilustração, o texto e os botões ficam inteiros dentro do cartão

#### Scenario: Cabeçalho alinhado
- **WHEN** a página inicial é exibida em qualquer largura de tela
- **THEN** o título, no cabeçalho, começa na mesma margem da grade de cartões, e o ícone do tema termina na borda direita da grade
