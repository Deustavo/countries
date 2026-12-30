# Spec Delta

## ADDED Requirements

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
- **WHEN** o usuário começa uma rodada com 2 tentativas e depois recarrega a página
- **THEN** a configuração aparece com 2 tentativas, e a rodada direta também usa 2

#### Scenario: Quantidade guardada inválida
- **WHEN** a quantidade guardada no navegador não é 1, 2, 3 nem infinita
- **THEN** a configuração usa 3 tentativas e mantém as outras escolhas guardadas

### Requirement: Configuração guardada antes das tentativas
Uma configuração guardada antes de existir a quantidade de tentativas SHALL continuar valendo, com 3 tentativas.

#### Scenario: Usuário que já jogava
- **WHEN** o usuário tem guardada uma configuração sem tentativas, só com a Europa e o tipo "Escrever o nome", e abre a configuração
- **THEN** só a Europa e só "Escrever o nome" estão marcados, e a quantidade de tentativas é 3

## MODIFIED Requirements

### Requirement: Acessibilidade da configuração
Todos os controles da configuração SHALL ser elementos nativos de formulário ou com papel ARIA equivalente, com nome acessível, operáveis por teclado, e os grupos (tipos de pergunta, continentes, tamanho da rodada, quantidade de tentativas, lista de bandeiras) MUST ter um rótulo de grupo.

#### Scenario: Uso só com teclado
- **WHEN** o usuário navega pela configuração usando só Tab, Espaço, setas e Enter
- **THEN** ele consegue marcar tipos de pergunta e continentes, ligar o filtro de soberania, escolher o tamanho e a quantidade de tentativas, buscar e excluir bandeiras e acionar "Começar"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela lê a configuração
- **THEN** cada controle anuncia seu nome e se está marcado, e as mudanças no número de bandeiras selecionadas são anunciadas
