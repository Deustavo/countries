# Spec Delta

## MODIFIED Requirements

### Requirement: Filtro por continente
A configuração SHALL permitir marcar um ou mais continentes (África, Américas, Ásia, Europa, Oceania e Antártida); só bandeiras dos continentes marcados entram no conjunto. Por padrão, todos MUST vir marcados.

#### Scenario: Padrão
- **WHEN** o usuário abre a configuração pela primeira vez
- **THEN** os seis continentes estão marcados e o conjunto contém as bandeiras do nível fácil

#### Scenario: Só um continente
- **WHEN** o usuário deixa marcada só a Europa e começa a rodada
- **THEN** todas as bandeiras e todas as opções de resposta da rodada são de países e territórios da Europa

#### Scenario: Quantidade por continente
- **WHEN** a configuração é exibida
- **THEN** cada continente mostra quantas bandeiras ele traz para o conjunto, considerando o filtro de soberania e as bandeiras excluídas

#### Scenario: Quantidade depois de excluir
- **WHEN** o usuário no nível difícil exclui o Brasil
- **THEN** a quantidade mostrada nas Américas diminui em 1

### Requirement: Exclusão de bandeiras específicas
A configuração SHALL listar as bandeiras do conjunto filtrado, com imagem e nome, e permitir desmarcar cada uma para excluí-la. Por padrão, estão excluídas as bandeiras que não fazem parte do nível fácil.

#### Scenario: Excluir uma bandeira
- **WHEN** o usuário desmarca a bandeira do Brasil na lista e começa a rodada
- **THEN** o Brasil não aparece na rodada, nem como resposta nem como opção errada

#### Scenario: Exclusão sobrevive à troca de filtros
- **WHEN** o usuário exclui o Brasil, desmarca as Américas e depois marca as Américas de novo
- **THEN** o Brasil continua desmarcado na lista

#### Scenario: Resumo da seleção
- **WHEN** o usuário exclui bandeiras ou muda os filtros
- **THEN** a tela informa quantas bandeiras estão no conjunto (por exemplo, "54 bandeiras selecionadas")

### Requirement: Lembrar a última configuração
Ao começar uma rodada, a configuração usada SHALL ser guardada no navegador. Na próxima vez que o usuário abrir a configuração, ela MUST vir preenchida com esses valores.

#### Scenario: Voltar outro dia
- **WHEN** o usuário começa uma rodada só com a Ásia, tamanho 20, o Japão excluído e só o tipo "Ligar os pares", e depois recarrega a página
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

### Requirement: Rodada direta com a última configuração
O endereço `/jogos/bandeiras` SHALL começar uma rodada direto, com a última configuração salva no navegador. Sem configuração salva, ou se ela não puder ser lida, a rodada MUST usar o nível fácil.

#### Scenario: Com configuração salva
- **WHEN** o usuário já começou uma rodada só com a Europa e tamanho 5, volta à página inicial e aciona "Jogar"
- **THEN** uma nova rodada de 5 perguntas começa, só com bandeiras da Europa, sem mostrar a tela de configuração

#### Scenario: Primeira visita
- **WHEN** o usuário sem configuração salva abre `/jogos/bandeiras`
- **THEN** uma rodada de 10 perguntas começa só com bandeiras do nível fácil

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível e o usuário abre `/jogos/bandeiras`
- **THEN** a rodada começa no nível fácil, sem erro

#### Scenario: Configuração salva insuficiente
- **WHEN** a configuração salva resulta em menos de 4 bandeiras
- **THEN** a tela de configuração aparece no lugar da rodada, com a mensagem "Selecione pelo menos 4 bandeiras para começar"

### Requirement: Acessibilidade da configuração
Todos os controles da configuração SHALL ser elementos nativos de formulário ou com papel ARIA equivalente, com nome acessível, operáveis por teclado, e os grupos (dificuldade, tipos de pergunta, continentes, tamanho da rodada, quantidade de tentativas, lista de bandeiras) MUST ter um rótulo de grupo.

#### Scenario: Uso só com teclado
- **WHEN** o usuário navega pela configuração usando só Tab, Espaço, setas e Enter
- **THEN** ele consegue escolher a dificuldade, marcar tipos de pergunta e continentes, ligar o filtro de soberania, escolher o tamanho e a quantidade de tentativas, buscar e excluir bandeiras e acionar "Começar"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela lê a configuração
- **THEN** cada controle anuncia seu nome e se está marcado, e as mudanças no número de bandeiras selecionadas são anunciadas
