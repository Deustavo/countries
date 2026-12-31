# flag-quiz-setup Specification

## Purpose

Tela de configuração exibida antes de cada rodada do jogo Bandeiras do mundo: permite escolher quais bandeiras entram no jogo (por continente, por soberania e por exclusão individual) e o tamanho da rodada, e lembra a última configuração usada.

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

### Requirement: Filtro de países soberanos
A configuração SHALL oferecer a opção "Só países soberanos", desligada por padrão. Ligada, ela MUST tirar do conjunto todas as entradas que não são estados soberanos.

#### Scenario: Ligar o filtro
- **WHEN** o usuário liga "Só países soberanos" e começa a rodada
- **THEN** nenhuma bandeira ou opção de resposta da rodada é de um território não soberano (por exemplo, Groenlândia ou Aruba)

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

### Requirement: Busca e ações em massa na lista de bandeiras
A lista de bandeiras SHALL ter um campo de busca por nome, que ignora maiúsculas e acentos, e as ações "Incluir todas" e "Excluir todas", que valem só para as bandeiras visíveis na lista.

#### Scenario: Buscar
- **WHEN** o usuário digita "sao" no campo de busca
- **THEN** a lista mostra só as bandeiras cujo nome contém "são" (como São Tomé e Príncipe), sem mudar quais estão marcadas

#### Scenario: Excluir todas as visíveis
- **WHEN** o usuário busca "ilhas" e aciona "Excluir todas"
- **THEN** só as bandeiras que aparecem na busca são desmarcadas, e as demais continuam como estavam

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

### Requirement: Acessibilidade da configuração
Todos os controles da configuração SHALL ser elementos nativos de formulário ou com papel ARIA equivalente, com nome acessível, operáveis por teclado, e os grupos (dificuldade, tipos de pergunta, continentes, tamanho da rodada, quantidade de tentativas, lista de bandeiras) MUST ter um rótulo de grupo.

#### Scenario: Uso só com teclado
- **WHEN** o usuário navega pela configuração usando só Tab, Espaço, setas e Enter
- **THEN** ele consegue escolher a dificuldade, marcar tipos de pergunta e continentes, ligar o filtro de soberania, escolher o tamanho e a quantidade de tentativas, buscar e excluir bandeiras e acionar "Começar"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela lê a configuração
- **THEN** cada controle anuncia seu nome e se está marcado, e as mudanças no número de bandeiras selecionadas são anunciadas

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

### Requirement: Lista de bandeiras em evidência ao abrir
Ao abrir "Escolher bandeiras", a página SHALL rolar até o título da lista ficar no topo da tela.

#### Scenario: Abrir a lista
- **WHEN** o usuário aciona "Escolher bandeiras" com a lista fechada
- **THEN** a lista abre e a página rola até o título dela ficar no topo da tela, com as bandeiras abaixo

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

### Requirement: Configuração guardada antes das tentativas
Uma configuração guardada antes de existir a quantidade de tentativas SHALL continuar valendo, com 3 tentativas.

#### Scenario: Usuário que já jogava
- **WHEN** o usuário tem guardada uma configuração sem tentativas, só com a Europa e o tipo "Escrever o nome", e abre a configuração
- **THEN** só a Europa e só "Escrever o nome" estão marcados, e a quantidade de tentativas é 3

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

### Requirement: Ajuda sobre os tipos de pergunta
O grupo "Tipos de pergunta" SHALL ter um botão "?" que abre uma janela modal com uma etapa para cada tipo, na ordem da configuração, estejam eles marcados ou não. Cada etapa SHALL mostrar o nome do tipo, um exemplo ilustrado, uma explicação e a posição ("Etapa 1 de 4"). A janela MUST ser operável por teclado, MUST anunciar a troca de etapa a leitores de tela e MUST NOT mudar a configuração.

#### Scenario: Abrir a ajuda
- **WHEN** o usuário aciona o "?" de "Tipos de pergunta"
- **THEN** a janela abre na etapa 1 de 4, que explica "Escolher o país", com "Voltar" indisponível

#### Scenario: Percorrer as etapas
- **WHEN** o usuário aciona "Próximo" até a última etapa
- **THEN** a janela explica, nesta ordem, "Escolher o país", "Escolher a bandeira", "Escrever o nome" e "Ligar os pares", e a última etapa mostra "Entendi" no lugar de "Próximo"

#### Scenario: Voltar uma etapa
- **WHEN** o usuário está na etapa 2 e aciona "Voltar"
- **THEN** a janela mostra a etapa 1

#### Scenario: Fechar
- **WHEN** o usuário aciona "Entendi", o "×" da janela ou a tecla Esc
- **THEN** a janela fecha, o foco volta ao "?" e a configuração continua como estava

#### Scenario: Reabrir
- **WHEN** o usuário fecha a janela na etapa 3 e aciona o "?" de novo
- **THEN** a janela abre na etapa 1

#### Scenario: Janela estável
- **WHEN** o usuário troca de etapa
- **THEN** a janela não muda de tamanho, e os botões continuam no mesmo lugar

### Requirement: Aviso de mais conteúdo para rolar
A configuração SHALL mostrar um aviso visual, com uma seta na direção da rolagem, enquanto houver itens fora da área visível: no topo da tela, se houver itens acima, e logo acima do rodapé, se houver itens abaixo. O aviso MUST NOT capturar cliques, ser lido por leitores de tela, mover o conteúdo nem cobrir o controle que recebe o foco pelo teclado.

#### Scenario: Início da página
- **WHEN** a configuração não cabe na tela e a página está no topo
- **THEN** só o aviso de baixo aparece

#### Scenario: Meio da página
- **WHEN** há itens escondidos acima e abaixo
- **THEN** os dois avisos aparecem

#### Scenario: Fim da página
- **WHEN** o usuário rola até o fim da configuração
- **THEN** só o aviso de cima aparece

#### Scenario: Tudo cabe na tela
- **WHEN** a configuração cabe inteira na tela
- **THEN** nenhum aviso aparece

#### Scenario: Conteúdo que cresce
- **WHEN** o usuário abre "Escolher bandeiras" e a lista passa da área visível
- **THEN** o aviso de baixo aparece

### Requirement: Configurações básicas e avançadas
A configuração SHALL mostrar sempre as opções básicas, nesta ordem: dificuldade, tipos de pergunta e tamanho da rodada. Depois delas, a seção recolhível "Configurações avançadas" SHALL reunir, nesta ordem: continentes, "Só países soberanos", tentativas e "Escolher bandeiras". A seção MUST começar fechada, exceto quando a configuração aberta tem menos de 4 bandeiras no conjunto. Abrir ou fechar a seção MUST NOT mudar a configuração.

#### Scenario: Entrada na configuração
- **WHEN** o usuário abre a configuração com bandeiras suficientes no conjunto
- **THEN** dificuldade, tipos de pergunta e tamanho da rodada estão visíveis, e "Configurações avançadas" está fechada

#### Scenario: Abrir as avançadas
- **WHEN** o usuário aciona "Configurações avançadas"
- **THEN** a seção abre com continentes, soberania, tentativas e "Escolher bandeiras", e a página rola até o título dela ficar no topo da tela, ou até o fim da página, se ela acabar antes

#### Scenario: Fechar e reabrir
- **WHEN** o usuário desmarca a Europa, fecha as avançadas e abre de novo
- **THEN** a Europa continua desmarcada, e o rodapé conta as bandeiras sem ela o tempo todo

#### Scenario: Bandeiras insuficientes ao abrir
- **WHEN** a configuração abre com menos de 4 bandeiras no conjunto
- **THEN** "Configurações avançadas" já está aberta, com os controles que resolvem o aviso do rodapé
