# Spec Delta

## ADDED Requirements

### Requirement: Fonte do site
Todos os textos do site SHALL usar a fonte Fredoka, servida pelo próprio site. A faixa de código decorativa é a única exceção e MUST continuar em fonte monoespaçada.

#### Scenario: Textos na mesma fonte
- **WHEN** o usuário abre a página inicial, a configuração, uma pergunta ou o resultado
- **THEN** títulos, textos, botões e campos aparecem em Fredoka

#### Scenario: Nomes com acentos
- **WHEN** uma opção mostra "São Tomé e Príncipe"
- **THEN** todas as letras, inclusive as acentuadas, aparecem em Fredoka

#### Scenario: Sem servidor externo
- **WHEN** qualquer página é carregada
- **THEN** nenhuma fonte é pedida a outro domínio

### Requirement: Botões em forma de tecla
Os botões com fundo ou moldura, os links com aparência de botão e as escolhas em forma de botão da configuração SHALL parecer uma tecla, com uma base visível que some quando a tecla afunda ao ser pressionada. As opções de resposta da partida MUST NOT usar essa forma.

#### Scenario: Apertar um botão
- **WHEN** o usuário mantém "Jogar", "Começar" ou "Continuar" pressionado
- **THEN** o botão desce sobre a base e, ao soltar, volta e executa a ação

#### Scenario: Apertar pela borda
- **WHEN** o usuário clica no limite superior ou inferior do botão
- **THEN** a ação é executada, mesmo com o deslocamento da tecla

#### Scenario: Escolha marcada na configuração
- **WHEN** uma escolha em forma de botão está marcada
- **THEN** ela aparece afundada e na cor de seleção, e as não marcadas aparecem levantadas

#### Scenario: Botão indisponível
- **WHEN** um botão está indisponível
- **THEN** ele aparece esmaecido e não afunda ao ser pressionado

#### Scenario: Vizinhos parados
- **WHEN** um botão é pressionado
- **THEN** nenhum outro elemento da página muda de lugar

#### Scenario: Base visível nos dois temas
- **WHEN** a página inicial é exibida no tema escuro ou no claro
- **THEN** a base dos botões se distingue da face do botão e do fundo da página
