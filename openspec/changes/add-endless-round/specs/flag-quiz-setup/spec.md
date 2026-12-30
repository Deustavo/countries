# Spec Delta

## ADDED Requirements

### Requirement: Escolha da rodada infinita
Com "Infinita" escolhida, a configuração SHALL informar "Rodada infinita" no lugar do número de perguntas. A escolha SHALL ser lembrada como os outros tamanhos, inclusive na rodada direta. Os mínimos de bandeiras e de tipos de pergunta MUST valer também para ela.

#### Scenario: Resumo
- **WHEN** o usuário escolhe "Infinita" com 54 bandeiras no conjunto
- **THEN** o rodapé mostra "54 bandeiras selecionadas" e "Rodada infinita"

#### Scenario: Lembrar a escolha
- **WHEN** o usuário começa uma rodada infinita e depois recarrega a configuração
- **THEN** "Infinita" está escolhida

#### Scenario: Rodada direta
- **WHEN** a configuração salva é "Infinita" e o usuário aciona "Jogar" na página inicial
- **THEN** uma rodada infinita começa, sem mostrar a tela de configuração

#### Scenario: Bandeiras insuficientes
- **WHEN** "Infinita" está escolhida e o conjunto tem 3 bandeiras
- **THEN** "Começar" fica indisponível, com a mensagem "Selecione pelo menos 4 bandeiras para começar"

### Requirement: Configuração guardada com "Todas"
Uma configuração guardada com o antigo tamanho "Todas" SHALL continuar valendo, com "Infinita" no lugar dele e as outras escolhas mantidas.

#### Scenario: Usuário que jogava com "Todas"
- **WHEN** o usuário tem guardada uma configuração com "Todas" e só a Europa, e abre a configuração
- **THEN** "Infinita" está escolhida, e só a Europa está marcada

#### Scenario: Rodada direta
- **WHEN** a configuração guardada tem "Todas" e o usuário aciona "Jogar" na página inicial
- **THEN** uma rodada infinita começa

### Requirement: Opções de tamanho da rodada
A configuração SHALL permitir escolher o tamanho da rodada entre 5, 10, 20 e "Infinita"; o padrão MUST ser 10. Se o conjunto tiver menos bandeiras que o número escolhido, a rodada MUST ter uma pergunta por bandeira do conjunto.

#### Scenario: Escolher 5
- **WHEN** o usuário escolhe 5 e começa a rodada
- **THEN** a rodada tem 5 perguntas

#### Scenario: Conjunto menor que o tamanho
- **WHEN** o conjunto tem 7 bandeiras, o tamanho escolhido é 10 e o usuário começa a rodada
- **THEN** a rodada tem 7 perguntas, e a tela de configuração já informava "Rodada de 7 perguntas" antes de começar

#### Scenario: Infinita
- **WHEN** o usuário escolhe "Infinita" com 7 bandeiras no conjunto e começa a rodada
- **THEN** a rodada continua depois da 7ª pergunta

## REMOVED Requirements

### Requirement: Tamanho da rodada
**Reason**: "Infinita" substitui "Todas", e a rodada com uma pergunta para cada bandeira do conjunto deixa de ser uma opção.
**Migration**: As opções passam para "Opções de tamanho da rodada". Uma configuração guardada com "Todas" abre com "Infinita".
