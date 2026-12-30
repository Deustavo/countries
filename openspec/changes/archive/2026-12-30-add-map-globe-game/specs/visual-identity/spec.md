# Spec Delta

## MODIFIED Requirements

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
