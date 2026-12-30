# flag-quiz-difficulty Specification

## Purpose

Níveis de dificuldade do jogo Bandeiras do mundo: configurações prontas que escolhem as bandeiras e a quantidade de tentativas, para o usuário jogar sem ajustar cada opção.

## Requirements

### Requirement: Seleção de dificuldade
O topo da tela de configuração SHALL ter o grupo "Dificuldade", antes de todas as outras opções, com "Fácil", "Médio", "Difícil" e "Customizado", das quais exatamente uma MUST estar marcada.

#### Scenario: Primeira visita
- **WHEN** o usuário sem nada guardado abre a configuração
- **THEN** "Dificuldade" é a primeira opção da tela, com "Fácil" marcado

#### Scenario: Uso só com teclado
- **WHEN** o usuário leva o foco ao grupo "Dificuldade" e usa as setas
- **THEN** a dificuldade marcada muda, e as outras opções a acompanham

### Requirement: Nível preenche a configuração
Escolher "Fácil", "Médio" ou "Difícil" SHALL substituir todas as opções da configuração pelas do nível. Os três MUST usar todos os tipos de pergunta, todos os continentes, 10 perguntas e "Só países soberanos" desligado.

#### Scenario: Trocar de nível
- **WHEN** o usuário com "Fácil" marcado escolhe "Difícil"
- **THEN** a quantidade de bandeiras, as contagens por continente e as tentativas mudam na hora para as do nível difícil

#### Scenario: Desfazer ajustes
- **WHEN** o usuário com tamanho 5 e só a Europa marcada escolhe "Médio"
- **THEN** o tamanho volta a 10 e os seis continentes ficam marcados

### Requirement: Bandeiras de cada nível
O nível fácil SHALL ter só países muito conhecidos; o médio SHALL ter todas as do fácil, mais países menos conhecidos e algumas ilhas e territórios; o difícil SHALL ter o catálogo completo. Cada nível MUST ter mais bandeiras que o anterior.

#### Scenario: Fácil
- **WHEN** o usuário escolhe "Fácil" e abre a lista de bandeiras
- **THEN** Brasil, Japão e França estão marcados, e Islândia, Fiji, Tuvalu e Aruba, não

#### Scenario: Médio
- **WHEN** o usuário escolhe "Médio" e abre a lista de bandeiras
- **THEN** Brasil, Islândia, Fiji e Groenlândia estão marcados, e Tuvalu e Aruba, não

#### Scenario: Difícil
- **WHEN** o usuário escolhe "Difícil"
- **THEN** todas as bandeiras do catálogo estão no conjunto

### Requirement: Tentativas de cada nível
A quantidade de tentativas para escrever o nome SHALL diminuir conforme a dificuldade: 3 no fácil, 2 no médio e 1 no difícil.

#### Scenario: Níveis
- **WHEN** o usuário escolhe "Fácil", depois "Médio" e depois "Difícil"
- **THEN** "Tentativas para escrever o nome" mostra 3, depois 2 e depois 1

#### Scenario: Na rodada
- **WHEN** o usuário começa uma rodada no difícil e escreve um nome errado
- **THEN** a pergunta conta como erro na primeira tentativa

### Requirement: Editar muda para customizado
Editar qualquer opção com um nível marcado SHALL mudar a dificuldade para "Customizado", mantendo o resto das opções como estava no nível. A mudança MUST ser anunciada a leitores de tela.

#### Scenario: Mudar uma opção
- **WHEN** o usuário com "Fácil" marcado escolhe o tamanho 20
- **THEN** "Customizado" fica marcado, o tamanho é 20 e as bandeiras continuam sendo as do fácil

#### Scenario: Excluir uma bandeira
- **WHEN** o usuário com "Médio" marcado desmarca o Brasil na lista
- **THEN** "Customizado" fica marcado e só o Brasil sai do conjunto

#### Scenario: Buscar não é editar
- **WHEN** o usuário com "Fácil" marcado digita na busca de bandeiras
- **THEN** "Fácil" continua marcado

#### Scenario: Leitor de tela
- **WHEN** uma edição muda a dificuldade para "Customizado"
- **THEN** o leitor de tela anuncia "Dificuldade: Customizado"

### Requirement: Escolher customizado
Escolher "Customizado" SHALL trazer de volta os últimos ajustes do usuário; se não houver nenhum, MUST manter as opções como estão.

#### Scenario: Voltar aos ajustes
- **WHEN** o usuário com só a Europa marcada em "Customizado" escolhe "Difícil" e depois "Customizado"
- **THEN** só a Europa está marcada de novo

#### Scenario: Sem ajustes anteriores
- **WHEN** o usuário que nunca editou nada escolhe "Customizado" a partir de "Fácil"
- **THEN** "Customizado" fica marcado e nenhuma outra opção muda

### Requirement: Lembrar a dificuldade
Ao começar uma rodada, a dificuldade e os últimos ajustes customizados SHALL ser guardados no navegador e valer na próxima configuração e na rodada direta. Sair sem acionar "Começar" MUST NOT mudar o que está guardado.

#### Scenario: Voltar outro dia
- **WHEN** o usuário começa uma rodada no médio e depois recarrega a configuração
- **THEN** "Médio" está marcado, com as opções dele

#### Scenario: Ajustes guardados junto do nível
- **WHEN** o usuário com ajustes customizados guardados começa uma rodada no fácil, recarrega a configuração e escolhe "Customizado"
- **THEN** os ajustes dele voltam

#### Scenario: Sair sem começar
- **WHEN** o usuário com "Fácil" guardado escolhe "Difícil" e sai pelo botão de fechar
- **THEN** a página inicial e a próxima rodada continuam no fácil

### Requirement: Configuração guardada antes da dificuldade
Uma configuração guardada antes de existir a dificuldade SHALL continuar valendo, como "Customizado".

#### Scenario: Usuário que já jogava
- **WHEN** o usuário tem guardada uma configuração antiga, só com a Europa e tamanho 5, e abre a configuração
- **THEN** "Customizado" está marcado, com só a Europa e tamanho 5
