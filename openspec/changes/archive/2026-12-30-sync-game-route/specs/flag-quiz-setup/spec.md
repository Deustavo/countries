# flag-quiz-setup

## ADDED Requirements

### Requirement: Endereço da tela aberta
Ao trocar entre a configuração e a rodada, o endereço e o título da aba SHALL passar a ser os da tela aberta: `/jogos/bandeiras` na rodada e `/jogos/bandeiras/configurar` na configuração. A troca MUST NOT criar uma entrada no histórico do navegador.

#### Scenario: Começar a rodada
- **WHEN** o usuário aciona "Começar" em `/jogos/bandeiras/configurar` e a rodada abre
- **THEN** o endereço é `/jogos/bandeiras`

#### Scenario: Recarregar durante a rodada
- **WHEN** o usuário começa uma rodada de 5 perguntas pela configuração e recarrega a página
- **THEN** uma nova rodada de 5 perguntas começa, sem mostrar a configuração

#### Scenario: Mudar a configuração
- **WHEN** o usuário aciona "Mudar configuração" no resultado
- **THEN** o endereço passa a ser `/jogos/bandeiras/configurar`

## MODIFIED Requirements

### Requirement: Lembrar a última configuração
Ao começar uma rodada, a configuração usada SHALL ser guardada no navegador. Na próxima vez que o usuário abrir a configuração, ela MUST vir preenchida com esses valores.

#### Scenario: Voltar outro dia
- **WHEN** o usuário começa uma rodada só com a Ásia, tamanho 20, o Japão excluído e só o tipo "Ligar os pares", e depois abre a configuração de novo
- **THEN** a configuração aparece com só a Ásia marcada, tamanho 20, o Japão desmarcado e só "Ligar os pares" marcado

#### Scenario: Dado guardado inválido
- **WHEN** a configuração guardada no navegador tem valores desconhecidos ou códigos de bandeiras que não existem mais
- **THEN** a configuração ignora as partes inválidas, usa o padrão no lugar delas e funciona normalmente

#### Scenario: Dado guardado ilegível
- **WHEN** o que está guardado no navegador está corrompido
- **THEN** a configuração abre no nível fácil e funciona normalmente

#### Scenario: Navegador sem armazenamento
- **WHEN** o armazenamento do navegador está indisponível ou bloqueado
- **THEN** a configuração abre no nível fácil e a rodada começa normalmente, só sem lembrar a escolha

### Requirement: Quantidade de tentativas
A configuração SHALL permitir escolher 1, 2, 3 ou infinitas tentativas para as perguntas "Escrever o nome"; o padrão MUST ser 3. A escolha SHALL valer para todas as perguntas desse tipo na rodada e MUST NOT afetar os outros tipos.

#### Scenario: Padrão
- **WHEN** o usuário abre a configuração pela primeira vez
- **THEN** "Tentativas para escrever o nome" está em 3

#### Scenario: Mudar a quantidade
- **WHEN** o usuário escolhe 2 tentativas e começa uma rodada de "Escrever o nome"
- **THEN** cada pergunta conta como erro no segundo nome errado

#### Scenario: Tentativas infinitas
- **WHEN** o usuário escolhe "Infinitas" e começa uma rodada de "Escrever o nome"
- **THEN** cada pergunta continua aberta a cada nome errado, até o acerto ou "Não sei"

#### Scenario: Outros tipos de pergunta
- **WHEN** o usuário escolhe 3 tentativas e erra uma pergunta "Escolher o país"
- **THEN** ela conta como erro na primeira resposta

#### Scenario: Lembrar a quantidade
- **WHEN** o usuário começa uma rodada com 2 tentativas e depois abre a configuração de novo
- **THEN** a configuração aparece com 2 tentativas, e a rodada direta também usa 2

#### Scenario: Quantidade guardada inválida
- **WHEN** a quantidade guardada no navegador não é 1, 2, 3 nem infinita
- **THEN** a configuração usa 3 tentativas e mantém as outras escolhas guardadas
