# Spec Delta

## ADDED Requirements

### Requirement: Tipos de pergunta
A configuração SHALL permitir marcar um ou mais tipos de pergunta: "Escolher o país", "Escolher a bandeira", "Escrever o nome" e "Ligar os pares". Por padrão, todos MUST vir marcados. A rodada MUST ter só perguntas dos tipos marcados.

#### Scenario: Padrão
- **WHEN** o usuário abre a configuração pela primeira vez
- **THEN** os quatro tipos de pergunta estão marcados

#### Scenario: Só um tipo
- **WHEN** o usuário deixa marcado só "Escrever o nome" e começa a rodada
- **THEN** todas as perguntas da rodada pedem para escrever o nome

### Requirement: Mínimo de um tipo de pergunta
A rodada MUST NOT começar sem nenhum tipo de pergunta marcado. Nesse caso, "Começar" SHALL ficar indisponível e a tela SHALL explicar o motivo.

#### Scenario: Nenhum tipo marcado
- **WHEN** o usuário desmarca os quatro tipos, com bandeiras suficientes no conjunto
- **THEN** "Começar" fica indisponível e a tela mostra "Selecione pelo menos um tipo de pergunta para começar"

#### Scenario: Faltam bandeiras e tipos
- **WHEN** não há nenhum tipo marcado e o conjunto tem menos de 4 bandeiras
- **THEN** a tela mostra primeiro "Selecione pelo menos 4 bandeiras para começar"

### Requirement: Configuração guardada antes dos tipos de pergunta
Uma configuração guardada antes de existirem os tipos de pergunta SHALL continuar valendo, com todos os tipos marcados.

#### Scenario: Usuário que já jogava
- **WHEN** o usuário tem guardada uma configuração antiga, só com a Europa e tamanho 5, e abre a configuração
- **THEN** só a Europa está marcada, o tamanho é 5 e os quatro tipos de pergunta estão marcados

## MODIFIED Requirements

### Requirement: Tamanho da rodada
A configuração SHALL permitir escolher o tamanho da rodada entre 5, 10, 20 e "Todas"; o padrão MUST ser 10. Se o conjunto tiver menos bandeiras que o tamanho escolhido, ou se "Todas" estiver escolhido, a rodada MUST ter uma pergunta por bandeira do conjunto.

#### Scenario: Escolher 5
- **WHEN** o usuário escolhe 5 e começa a rodada
- **THEN** a rodada tem 5 perguntas

#### Scenario: Conjunto menor que o tamanho
- **WHEN** o conjunto tem 7 bandeiras, o tamanho escolhido é 10 e o usuário começa a rodada
- **THEN** a rodada tem 7 perguntas, e a tela de configuração já informava "Rodada de 7 perguntas" antes de começar

#### Scenario: Todas
- **WHEN** o usuário escolhe "Todas" com 26 bandeiras no conjunto e começa a rodada
- **THEN** a rodada tem 26 perguntas, e cada bandeira do conjunto é o país sorteado de exatamente uma delas

### Requirement: Lembrar a última configuração
Ao começar uma rodada, a configuração usada SHALL ser guardada no navegador. Na próxima vez que o usuário abrir a configuração, ela MUST vir preenchida com esses valores.

#### Scenario: Voltar outro dia
- **WHEN** o usuário começa uma rodada só com a Ásia, tamanho 20, o Japão excluído e só o tipo "Ligar os pares", e depois recarrega a página
- **THEN** a configuração aparece com só a Ásia marcada, tamanho 20, o Japão desmarcado e só "Ligar os pares" marcado

#### Scenario: Dado guardado inválido
- **WHEN** o que está guardado no navegador está corrompido, tem valores desconhecidos ou códigos de bandeiras que não existem mais
- **THEN** a configuração ignora as partes inválidas, usa o padrão no lugar delas e funciona normalmente

#### Scenario: Navegador sem armazenamento
- **WHEN** o armazenamento do navegador está indisponível ou bloqueado
- **THEN** a configuração abre com os valores padrão e a rodada começa normalmente, só sem lembrar a escolha

### Requirement: Acessibilidade da configuração
Todos os controles da configuração SHALL ser elementos nativos de formulário ou com papel ARIA equivalente, com nome acessível, operáveis por teclado, e os grupos (tipos de pergunta, continentes, tamanho da rodada, lista de bandeiras) MUST ter um rótulo de grupo.

#### Scenario: Uso só com teclado
- **WHEN** o usuário navega pela configuração usando só Tab, Espaço, setas e Enter
- **THEN** ele consegue marcar tipos de pergunta e continentes, ligar o filtro de soberania, escolher o tamanho, buscar e excluir bandeiras e acionar "Começar"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela lê a configuração
- **THEN** cada controle anuncia seu nome e se está marcado, e as mudanças no número de bandeiras selecionadas são anunciadas
