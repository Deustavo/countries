# Spec Delta

## ADDED Requirements

### Requirement: Carimbo de visto
Ao responder, o jogo SHALL carimbar a bandeira com "Visto concedido", no acerto, ou "Visto negado", no erro, junto com o nome do país correto. O carimbo MUST ser removido ao avançar.

#### Scenario: Acerto
- **WHEN** o usuário escolhe a opção correta
- **THEN** a bandeira recebe um carimbo verde "Visto concedido" com o nome do país

#### Scenario: Erro
- **WHEN** o usuário escolhe uma opção incorreta
- **THEN** a bandeira recebe um carimbo vermelho "Visto negado" com o nome do país correto

#### Scenario: Próxima pergunta
- **WHEN** o usuário aciona "Continuar"
- **THEN** a nova bandeira aparece sem carimbo

#### Scenario: Carimbo com movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido
- **THEN** o carimbo aparece sem animação

### Requirement: Resultado das opções sem depender da cor
Depois da resposta, a opção correta SHALL mostrar o texto "certa", e a opção incorreta escolhida SHALL mostrar "sua resposta".

#### Scenario: Opções após um erro
- **WHEN** o usuário escolhe uma opção incorreta
- **THEN** a escolhida mostra "sua resposta", a correta mostra "certa" e as outras duas não mostram texto extra

### Requirement: Tela estável ao responder
O aparecimento do feedback e do carimbo MUST NOT deslocar o título, a bandeira ou as opções, nem mudar a altura da página.

#### Scenario: Responder
- **WHEN** o usuário responde a uma pergunta, certa ou errada
- **THEN** título, bandeira e opções continuam na mesma posição durante e depois da animação

#### Scenario: Continuar visível no celular
- **WHEN** o usuário responde a uma pergunta no celular
- **THEN** o botão "Continuar" está visível sem precisar rolar a página

## MODIFIED Requirements

### Requirement: Bandeira não revela a resposta
Antes da resposta, a bandeira exibida MUST NOT trazer o nome do país em texto visível. O texto alternativo MUST NOT trazer o nome em nenhum momento e SHALL ser genérico (por exemplo "Bandeira a identificar").

#### Scenario: Texto alternativo neutro
- **WHEN** um leitor de tela lê a bandeira da pergunta
- **THEN** ele anuncia um texto genérico, sem o nome do país

#### Scenario: Antes de responder
- **WHEN** uma pergunta é exibida e ainda não foi respondida
- **THEN** nem a bandeira nem a decoração da página mostram o nome do país

### Requirement: Progresso da rodada
Durante a rodada, o jogo SHALL exibir quantas das perguntas já foram respondidas e a posição da pergunta atual, como "4 de 10". Em rodadas de até 10 perguntas, SHALL haver uma marca por pergunta, que distingue acerto, erro, atual e pendente sem depender só da cor. Em rodadas maiores, SHALL haver uma barra contínua.

#### Scenario: Progresso avança
- **WHEN** o usuário responde a 4ª pergunta de uma rodada de 10
- **THEN** a barra de progresso indica 4 de 10

#### Scenario: Rodada de outro tamanho
- **WHEN** o usuário responde a 2ª pergunta de uma rodada de 5
- **THEN** a barra de progresso indica 2 de 5

#### Scenario: Marcas de acerto e erro
- **WHEN** o usuário acertou a 1ª pergunta, errou a 2ª e está na 3ª de uma rodada de 10
- **THEN** a 1ª marca aparece cheia, a 2ª, listrada, a 3ª, com contorno destacado, e as outras 7, vazias

#### Scenario: Rodada longa
- **WHEN** a rodada tem mais de 10 perguntas
- **THEN** o progresso aparece como uma barra contínua, com a posição da pergunta ao lado
