# flag-quiz-setup Specification

## Purpose

Tela de configuração exibida antes de cada rodada do jogo Bandeiras: permite escolher quais bandeiras entram no jogo (por continente, por soberania e por exclusão individual) e o tamanho da rodada, e lembra a última configuração usada.

## Requirements

### Requirement: Tela de configuração da rodada
O endereço `/jogos/bandeiras/configurar` SHALL mostrar a tela de configuração, preenchida com a última configuração salva. A partir dela, a rodada MUST começar somente quando o usuário acionar "Começar".

#### Scenario: Entrada no jogo
- **WHEN** o usuário abre `/jogos/bandeiras/configurar`
- **THEN** a tela mostra as opções de configuração e o botão "Começar", e nenhuma pergunta é exibida

#### Scenario: Começar a rodada
- **WHEN** o usuário aciona "Começar" com uma configuração válida
- **THEN** a folha da configuração desce e, depois, a primeira pergunta da rodada é exibida, com a barra de progresso zerada

#### Scenario: Sair pela configuração
- **WHEN** o usuário aciona o botão de fechar na tela de configuração
- **THEN** a folha desce, o site volta para a página inicial sem pedir confirmação, e as mudanças feitas sem acionar "Começar" não são salvas

### Requirement: Filtro por continente
A configuração SHALL permitir marcar um ou mais continentes (África, Américas, Ásia, Europa, Oceania e Antártida); só bandeiras dos continentes marcados entram no conjunto. Por padrão, todos MUST vir marcados.

#### Scenario: Padrão
- **WHEN** o usuário abre a configuração pela primeira vez
- **THEN** os seis continentes estão marcados e o conjunto contém todas as bandeiras do catálogo

#### Scenario: Só um continente
- **WHEN** o usuário deixa marcada só a Europa e começa a rodada
- **THEN** todas as bandeiras e todas as opções de resposta da rodada são de países e territórios da Europa

#### Scenario: Quantidade por continente
- **WHEN** a configuração é exibida
- **THEN** cada continente mostra quantas bandeiras ele traz para o conjunto, considerando o filtro de soberania

### Requirement: Filtro de países soberanos
A configuração SHALL oferecer a opção "Só países soberanos", desligada por padrão. Ligada, ela MUST tirar do conjunto todas as entradas que não são estados soberanos.

#### Scenario: Ligar o filtro
- **WHEN** o usuário liga "Só países soberanos" e começa a rodada
- **THEN** nenhuma bandeira ou opção de resposta da rodada é de um território não soberano (por exemplo, Groenlândia ou Aruba)

### Requirement: Exclusão de bandeiras específicas
A configuração SHALL listar as bandeiras do conjunto filtrado, com imagem e nome, e permitir desmarcar cada uma para excluí-la. Por padrão, nenhuma bandeira está excluída.

#### Scenario: Excluir uma bandeira
- **WHEN** o usuário desmarca a bandeira do Brasil na lista e começa a rodada
- **THEN** o Brasil não aparece na rodada, nem como resposta nem como opção errada

#### Scenario: Exclusão sobrevive à troca de filtros
- **WHEN** o usuário exclui o Brasil, desmarca as Américas e depois marca as Américas de novo
- **THEN** o Brasil continua desmarcado na lista

#### Scenario: Resumo da seleção
- **WHEN** o usuário exclui bandeiras ou muda os filtros
- **THEN** a tela informa quantas bandeiras estão no conjunto (por exemplo, "54 bandeiras selecionadas")

### Requirement: Busca e ações em massa na lista de bandeiras
A lista de bandeiras SHALL ter um campo de busca por nome, que ignora maiúsculas e acentos, e as ações "Incluir todas" e "Excluir todas", que valem só para as bandeiras visíveis na lista.

#### Scenario: Buscar
- **WHEN** o usuário digita "sao" no campo de busca
- **THEN** a lista mostra só as bandeiras cujo nome contém "são" (como São Tomé e Príncipe), sem mudar quais estão marcadas

#### Scenario: Excluir todas as visíveis
- **WHEN** o usuário busca "ilhas" e aciona "Excluir todas"
- **THEN** só as bandeiras que aparecem na busca são desmarcadas, e as demais continuam como estavam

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

### Requirement: Mínimo de 4 bandeiras
A rodada MUST NOT começar com menos de 4 bandeiras no conjunto. Nesse caso, "Começar" SHALL ficar indisponível e a tela SHALL explicar o motivo.

#### Scenario: Conjunto pequeno demais
- **WHEN** o conjunto fica com 3 bandeiras (por exemplo, só a Antártida marcada)
- **THEN** "Começar" fica indisponível e a tela mostra "Selecione pelo menos 4 bandeiras para começar"

#### Scenario: Nenhum continente
- **WHEN** o usuário desmarca todos os continentes
- **THEN** o conjunto fica vazio e "Começar" fica indisponível com a mesma mensagem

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

### Requirement: Rodada direta com a última configuração
O endereço `/jogos/bandeiras` SHALL começar uma rodada direto, com a última configuração salva no navegador. Sem configuração salva, ou se ela não puder ser lida, a rodada MUST usar a configuração padrão.

#### Scenario: Com configuração salva
- **WHEN** o usuário já começou uma rodada só com a Europa e tamanho 5, volta à página inicial e aciona "Jogar"
- **THEN** uma nova rodada de 5 perguntas começa, só com bandeiras da Europa, sem mostrar a tela de configuração

#### Scenario: Primeira visita
- **WHEN** o usuário sem configuração salva abre `/jogos/bandeiras`
- **THEN** uma rodada de 10 perguntas começa com o catálogo completo

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível e o usuário abre `/jogos/bandeiras`
- **THEN** a rodada começa com a configuração padrão, sem erro

#### Scenario: Configuração salva insuficiente
- **WHEN** a configuração salva resulta em menos de 4 bandeiras
- **THEN** a tela de configuração aparece no lugar da rodada, com a mensagem "Selecione pelo menos 4 bandeiras para começar"

### Requirement: Lista de bandeiras recolhível
A lista "Escolher bandeiras" SHALL ser uma seção recolhível, fechada ao entrar na configuração, com o comportamento padrão das seções recolhíveis do site. Fechar a lista MUST NOT perder a busca nem as exclusões.

#### Scenario: Abrir e fechar com animação
- **WHEN** o usuário aciona "Escolher bandeiras" para abrir e depois para fechar
- **THEN** a lista abre e fecha com animação

#### Scenario: Reabrir
- **WHEN** o usuário busca "bra", desmarca o Brasil, fecha a lista e abre de novo
- **THEN** a busca "bra" continua preenchida e o Brasil continua desmarcado

### Requirement: Foco visível acima do rodapé
O rodapé fixo da configuração MUST NOT cobrir o controle que recebe o foco pelo teclado.

#### Scenario: Percorrer a lista de bandeiras
- **WHEN** o usuário abre "Escolher bandeiras" e avança com Tab por ela
- **THEN** cada controle com foco aparece inteiro acima do rodapé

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
