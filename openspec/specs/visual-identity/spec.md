# visual-identity Specification

## Purpose

Define a identidade de passaporte do site: a capa na página inicial, o papel nas telas de jogo, como as páginas se adaptam ao tamanho da tela e como a decoração convive com a leitura.

## Requirements

### Requirement: Capa na página inicial
A página inicial SHALL ter a aparência de uma capa de passaporte, com o cartão de cada jogo emoldurado e um brasão decorativo. No tema escuro, a capa MUST ser azul-marinho com textos dourados.

#### Scenario: Primeira visita
- **WHEN** um usuário sem tema guardado abre a página inicial
- **THEN** ele vê o fundo azul-marinho, os textos dourados e o cartão "Bandeiras do mundo" com moldura, brasão e as bandeiras de exemplo

### Requirement: Lista de jogos na página inicial
A página inicial SHALL mostrar os jogos em uma grade abaixo do título, com um cartão quadrado por jogo e, de cima para baixo, a ilustração, o texto e os botões. Nos jogos disponíveis, que não têm descrição, a ilustração MUST ocupar a altura que sobra do quadrado. Quando o conteúdo não couber no quadrado, o cartão MUST crescer na altura, sem cortar nada. O cabeçalho MUST ter o título, com o nome do site, e o botão de tema, e seguir as mesmas margens laterais do conteúdo.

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

### Requirement: Telas de jogo sobre papel
A configuração, a pergunta e o resultado SHALL ser exibidos sobre uma página de papel de passaporte. O papel MUST ter as mesmas cores nos dois temas. A pergunta do jogo "Países no mapa" é a exceção: o globo MUST ocupar a tela, sobre o fundo do site.

#### Scenario: Papel nos dois temas
- **WHEN** o usuário abre o jogo no tema escuro e depois no claro
- **THEN** o papel é igual nos dois, e só o fundo em volta dele muda

#### Scenario: Pergunta no globo
- **WHEN** uma pergunta de "Países no mapa" é exibida
- **THEN** ela ocupa a tela inteira, sem folha de papel, e a configuração e o resultado desse jogo continuam sobre o papel

#### Scenario: Globo nos dois temas
- **WHEN** o usuário vê o globo no tema escuro e depois no claro
- **THEN** as cores do globo são as mesmas, e o texto da pergunta é legível nos dois

### Requirement: Página dupla e página única
Em telas a partir de 768 px de largura, a pergunta e o resultado SHALL usar uma página dupla, com uma dobra no centro, exceto a pergunta do jogo "Países no mapa". Em telas menores, o conteúdo SHALL ficar em uma página única, sem dobra. Nenhuma tela MUST ter rolagem horizontal.

#### Scenario: Pergunta no desktop
- **WHEN** uma pergunta de "Escolher o país" ou "Escrever o nome" é exibida em uma tela de 1280 px de largura
- **THEN** a bandeira fica na página esquerda, e o título e as opções, ou o campo de texto, ficam na direita

#### Scenario: Escolher a bandeira no desktop
- **WHEN** uma pergunta de "Escolher a bandeira" é exibida em uma tela de 1280 px de largura
- **THEN** o nome do país fica na página esquerda, e o título e as 4 bandeiras, em duas linhas de duas, ficam na direita

#### Scenario: Ligar os pares no desktop
- **WHEN** uma pergunta de "Ligar os pares" é exibida em uma tela de 1280 px de largura
- **THEN** a coluna de bandeiras fica na página esquerda, e a coluna de nomes, na direita

#### Scenario: Pergunta no celular
- **WHEN** uma pergunta de "Escolher o país" ou "Escrever o nome" é exibida em uma tela de 412 px de largura
- **THEN** a bandeira, o título e as opções, ou o campo de texto, ficam em uma coluna, sem dobra e sem rolagem horizontal

#### Scenario: Ligar os pares no celular
- **WHEN** uma pergunta de "Ligar os pares" é exibida em uma tela de 412 px de largura
- **THEN** as bandeiras e os nomes ficam em duas colunas lado a lado, sem dobra e sem rolagem horizontal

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

### Requirement: Folha destacada do fundo
A folha de papel SHALL se distinguir do fundo do site nos dois temas, por um contorno e por um tom diferente do fundo.

#### Scenario: Jogo no tema claro
- **WHEN** o usuário abre o jogo no tema claro
- **THEN** as bordas da folha são visíveis sobre o fundo, em todos os lados

### Requirement: Folha que sobe ao abrir
Ao abrir a configuração ou uma rodada, a folha de papel SHALL subir a partir de baixo da tela até o seu lugar, uma única vez e sem criar rolagem.

#### Scenario: Abrir uma rodada
- **WHEN** o usuário aciona "Jogar" na página inicial
- **THEN** a folha sobe até o lugar, com a pergunta nela

#### Scenario: Da última pergunta ao resultado
- **WHEN** o usuário continua depois da última pergunta de "Bandeiras do mundo"
- **THEN** o resultado aparece na mesma folha, que não se move

### Requirement: Folha que desce ao fechar
Ao sair do jogo ou trocar de tela, a folha SHALL descer até sair da tela, e a próxima etapa MUST começar somente depois disso. Enquanto desce, a folha não responde a ações. A tela do globo SHALL subir e descer do mesmo modo que a folha.

#### Scenario: Trocar de tela
- **WHEN** o usuário aciona "Começar", "Jogar novamente" ou "Mudar configuração"
- **THEN** a folha atual desce e, depois, a folha da próxima tela sobe

#### Scenario: Sair do jogo
- **WHEN** o usuário sai para a página inicial
- **THEN** a folha desce e, depois, a página inicial abre

#### Scenario: Voltar pelo navegador
- **WHEN** o usuário sai do jogo e volta com o botão do navegador
- **THEN** a folha está visível

#### Scenario: Da pergunta no globo ao resultado
- **WHEN** o usuário continua depois da última pergunta de "Países no mapa"
- **THEN** a tela do globo desce e, depois, a folha do resultado sobe

### Requirement: Folha com movimento reduzido
Quando o sistema do usuário pede movimento reduzido, as telas de jogo MUST abrir e fechar imediatamente, sem animação.

#### Scenario: Preferência ativa
- **WHEN** o usuário com movimento reduzido aciona "Começar"
- **THEN** a pergunta aparece imediatamente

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

### Requirement: Entrada e saída da página inicial
Ao abrir a página inicial, os seus elementos SHALL subir a partir de baixo da tela até o lugar, um pouco depois um do outro, com o mesmo movimento da folha do jogo e sem criar rolagem. Ao sair dela para outra página do site, tudo SHALL descer até sair da tela, e a outra página MUST abrir somente depois disso. Com movimento reduzido, as duas trocas MUST ser imediatas.

#### Scenario: Abrir a página inicial
- **WHEN** o usuário abre a página inicial ou volta para ela
- **THEN** o título, a frase e os cartões sobem até o lugar, nessa ordem

#### Scenario: Sair para o jogo
- **WHEN** o usuário aciona "Jogar" ou a engrenagem
- **THEN** a página inicial desce inteira e, depois, a folha do jogo sobe

#### Scenario: Voltar pelo navegador
- **WHEN** o usuário entra no jogo e volta com o botão do navegador
- **THEN** a página inicial está visível e responde

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido
- **THEN** a página inicial abre e fecha sem animação
