# Spec Delta

## Purpose

Jogo de múltipla escolha no estilo Duolingo para memorizar as bandeiras: o usuário vê uma bandeira, escolhe o país correto e recebe feedback imediato, em rodadas curtas de 10 perguntas.

## ADDED Requirements

### Requirement: Rodada de 10 bandeiras
Cada rodada SHALL ter exatamente 10 perguntas, com 10 países distintos sorteados aleatoriamente do catálogo completo.

#### Scenario: Início de rodada
- **WHEN** o usuário inicia uma rodada
- **THEN** a rodada contém 10 perguntas e nenhum país aparece como resposta correta mais de uma vez

#### Scenario: Rodadas variam
- **WHEN** o usuário joga duas rodadas seguidas
- **THEN** os países sorteados são escolhidos de novo, sem uma ordem fixa

### Requirement: Pergunta de múltipla escolha
Cada pergunta SHALL exibir uma bandeira e 4 opções com nomes de países, exatamente uma correta, em ordem aleatória. As opções incorretas MUST ser distintas entre si e da correta, e SHALL vir preferencialmente da mesma região da resposta.

#### Scenario: Opções exibidas
- **WHEN** uma pergunta é exibida
- **THEN** a tela mostra uma bandeira e 4 nomes de países diferentes, dos quais apenas um corresponde à bandeira

#### Scenario: Posição da resposta varia
- **WHEN** várias perguntas são exibidas
- **THEN** a opção correta não fica sempre na mesma posição

### Requirement: Bandeira não revela a resposta
A bandeira exibida MUST NOT trazer o nome do país em texto visível ou em texto alternativo; o texto alternativo SHALL ser genérico (por exemplo "Bandeira a identificar").

#### Scenario: Texto alternativo neutro
- **WHEN** um leitor de tela lê a bandeira da pergunta
- **THEN** ele anuncia um texto genérico, sem o nome do país

### Requirement: Feedback de acerto
Ao selecionar a opção correta, o jogo SHALL destacar a opção em verde, mostrar uma mensagem de acerto e bloquear novas seleções naquela pergunta.

#### Scenario: Usuário acerta
- **WHEN** o usuário seleciona a opção correta
- **THEN** a opção fica destacada em verde, aparece um painel de feedback positivo com o botão "Continuar" e as demais opções ficam desabilitadas

### Requirement: Feedback de erro com animação da opção correta
Ao selecionar uma opção incorreta, o jogo SHALL marcar a escolha em vermelho, mostrar uma mensagem de erro com o nome do país correto e animar a opção correta para chamar a atenção do usuário, bloqueando novas seleções.

#### Scenario: Usuário erra
- **WHEN** o usuário seleciona uma opção incorreta
- **THEN** a opção escolhida fica vermelha, a opção correta é destacada em verde com uma animação, e aparece um painel de erro informando a resposta correta com o botão "Continuar"

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido (`prefers-reduced-motion`)
- **THEN** a opção correta é destacada sem animação de movimento

### Requirement: Avanço entre perguntas
O jogo SHALL avançar para a próxima pergunta somente quando o usuário acionar "Continuar" após o feedback.

#### Scenario: Continuar
- **WHEN** o usuário aciona "Continuar" após o feedback da pergunta 3
- **THEN** a pergunta 4 é exibida sem opção selecionada

### Requirement: Progresso da rodada
Durante a rodada, o jogo SHALL exibir uma barra de progresso que reflete quantas das 10 perguntas já foram respondidas.

#### Scenario: Progresso avança
- **WHEN** o usuário responde a 4ª pergunta
- **THEN** a barra de progresso indica 4 de 10

### Requirement: Tela de resultado
Ao fim da 10ª pergunta, o jogo SHALL exibir o número de acertos, a lista das bandeiras erradas com o nome correto e uma ação para jogar uma nova rodada.

#### Scenario: Fim da rodada
- **WHEN** o usuário aciona "Continuar" após a 10ª pergunta
- **THEN** a tela de resultado mostra "N de 10" acertos, cada bandeira errada com seu nome correto e o botão "Jogar novamente"

#### Scenario: Jogar novamente
- **WHEN** o usuário aciona "Jogar novamente"
- **THEN** uma nova rodada de 10 perguntas começa com a barra de progresso zerada

### Requirement: Sair da rodada
O jogo SHALL oferecer uma ação para sair da rodada e voltar à página inicial a qualquer momento.

#### Scenario: Usuário sai
- **WHEN** o usuário aciona o botão de fechar durante a rodada
- **THEN** o site volta para a página inicial

### Requirement: Uso por teclado
As opções e o botão "Continuar" SHALL ser operáveis por teclado, incluindo as teclas 1 a 4 para escolher uma opção e Enter para continuar.

#### Scenario: Resposta pelo teclado
- **WHEN** o usuário pressiona a tecla 2 durante uma pergunta sem resposta
- **THEN** a segunda opção é selecionada e o feedback correspondente é exibido

#### Scenario: Continuar pelo teclado
- **WHEN** o feedback está visível e o usuário pressiona Enter
- **THEN** o jogo avança para a próxima pergunta
