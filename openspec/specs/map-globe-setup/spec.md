# map-globe-setup Specification

## Purpose

Configuração e níveis de dificuldade do jogo "Países no mapa": quais países entram, o que a pergunta mostra, quantas perguntas e tentativas, e como a escolha é lembrada no navegador.

## Requirements

### Requirement: Tela de configuração do globo
O endereço `/jogos/mapa/configurar` SHALL mostrar a configuração, preenchida com a última que foi salva, com os mesmos controles e a mesma organização da configuração de "Bandeiras do mundo", inclusive a seção recolhível "Configurações avançadas". A rodada MUST começar somente quando o usuário acionar "Começar". Sair antes disso MUST NOT mudar o que está salvo.

#### Scenario: Abrir a configuração
- **WHEN** o usuário aciona a engrenagem do cartão "Países no mapa"
- **THEN** a tela mostra, nesta ordem, dificuldade, "Mostrar na pergunta", tamanho da rodada e "Configurações avançadas", que está fechada

#### Scenario: Abrir as avançadas
- **WHEN** o usuário aciona "Configurações avançadas"
- **THEN** a seção mostra, nesta ordem, continentes, "Só países soberanos", tentativas e "Escolher países"

#### Scenario: Países insuficientes ao abrir
- **WHEN** a configuração abre com menos de 4 países no conjunto
- **THEN** "Configurações avançadas" já está aberta

#### Scenario: Sair sem começar
- **WHEN** o usuário com "Fácil" salvo escolhe "Difícil" e sai pelo botão de fechar
- **THEN** a próxima rodada continua no fácil

### Requirement: Rodada direta do globo
O endereço `/jogos/mapa` SHALL começar uma rodada direto, com a última configuração salva. Sem ela, ou se não puder ser lida, a rodada MUST usar o nível fácil. Se ela tiver menos de 4 países, a configuração SHALL abrir no lugar da rodada.

#### Scenario: Primeira visita
- **WHEN** o usuário sem nada salvo aciona "Jogar" no cartão "Países no mapa"
- **THEN** uma rodada de 10 perguntas começa, só com países do nível fácil

#### Scenario: Com configuração salva
- **WHEN** o usuário já começou uma rodada só com a Europa e tamanho 5 e abre `/jogos/mapa`
- **THEN** uma rodada de 5 perguntas começa, só com países da Europa

### Requirement: Níveis de dificuldade do globo
A configuração SHALL ter o grupo "Dificuldade", com "Fácil", "Médio", "Difícil" e "Customizado". Os três níveis SHALL usar as mesmas listas de países do jogo de bandeiras, limitadas ao que existe no globo, com 3, 2 e 1 tentativas. Todos MUST usar todos os continentes, 10 perguntas, bandeira e nome na pergunta e "Só países soberanos" desligado.

#### Scenario: Fácil
- **WHEN** o usuário escolhe "Fácil"
- **THEN** Brasil, Japão e França estão no conjunto, Tuvalu e Aruba não, e as tentativas são 3

#### Scenario: Difícil
- **WHEN** o usuário escolhe "Difícil"
- **THEN** todos os países e territórios do globo que estão no catálogo entram no conjunto, e a tentativa é 1

### Requirement: Customizado no globo
Editar qualquer opção com um nível marcado SHALL mudar a dificuldade para "Customizado", manter as outras opções e anunciar a mudança a leitores de tela. Escolher "Customizado" SHALL trazer de volta os últimos ajustes do usuário ou, sem ajustes, manter as opções como estão.

#### Scenario: Editar uma opção
- **WHEN** o usuário com "Fácil" marcado escolhe "Só a bandeira"
- **THEN** "Customizado" fica marcado, e os países e as tentativas continuam os do fácil

#### Scenario: Voltar aos ajustes
- **WHEN** o usuário com só a Europa em "Customizado" escolhe "Difícil" e depois "Customizado"
- **THEN** só a Europa está marcada de novo

### Requirement: O que a pergunta mostra
A configuração SHALL permitir escolher "Mostrar na pergunta" entre "Bandeira e nome", "Só a bandeira" e "Só o nome". O padrão MUST ser "Bandeira e nome".

#### Scenario: Padrão
- **WHEN** o usuário abre a configuração pela primeira vez
- **THEN** "Bandeira e nome" está escolhido

#### Scenario: Só o nome
- **WHEN** o usuário escolhe "Só o nome" e começa a rodada
- **THEN** nenhuma pergunta mostra a bandeira

### Requirement: Países do conjunto do globo
A configuração SHALL permitir filtrar os países por continente e por soberania, e incluir ou excluir cada um numa lista com busca, "Incluir todos" e "Excluir todos". Ela SHALL mostrar quantos países há por continente e no conjunto. Inglaterra, Escócia, País de Gales e Irlanda do Norte MUST NOT aparecer, porque o globo mostra o Reino Unido inteiro.

#### Scenario: Só um continente
- **WHEN** o usuário deixa só a África marcada e começa a rodada
- **THEN** todas as perguntas são de países e territórios da África

#### Scenario: Excluir um país
- **WHEN** o usuário desmarca o Brasil e começa a rodada
- **THEN** o Brasil não é perguntado, mas continua no globo e pode ser escolhido por engano

#### Scenario: Só soberanos
- **WHEN** o usuário liga "Só países soberanos"
- **THEN** a Groenlândia sai da lista e do conjunto

#### Scenario: Nações do Reino Unido
- **WHEN** o usuário busca "Escócia" na lista
- **THEN** nenhum país é encontrado

### Requirement: Mínimo de 4 países
A rodada MUST NOT começar com menos de 4 países no conjunto. Nesse caso, "Começar" SHALL ficar indisponível, e a tela SHALL explicar o motivo.

#### Scenario: Conjunto pequeno demais
- **WHEN** o usuário deixa marcada só a Antártida
- **THEN** "Começar" fica indisponível, e a tela mostra "Selecione pelo menos 4 países para começar"

### Requirement: Tamanho da rodada do globo
A configuração SHALL permitir escolher 5, 10, 20 ou "Infinita"; o padrão MUST ser 10. O rodapé SHALL informar quantos países estão no conjunto e quantas perguntas a rodada terá.

#### Scenario: Conjunto menor que o tamanho
- **WHEN** o conjunto tem 7 países e o tamanho é 10
- **THEN** o rodapé mostra "7 países selecionados" e "Rodada de 7 perguntas"

#### Scenario: Infinita
- **WHEN** o usuário escolhe "Infinita"
- **THEN** o rodapé mostra "Rodada infinita"

### Requirement: Escolha das tentativas do globo
A configuração SHALL permitir escolher 1, 2, 3 ou infinitas tentativas por pergunta.

#### Scenario: Mudar a quantidade
- **WHEN** o usuário escolhe 2 tentativas e começa a rodada
- **THEN** cada pergunta conta como erro no segundo país errado

### Requirement: Lembrar a configuração do globo
Ao começar uma rodada, a dificuldade e os últimos ajustes SHALL ser guardados no navegador, separados dos do jogo de bandeiras. Partes inválidas do que está guardado MUST ser trocadas pelo padrão. Sem armazenamento, o jogo MUST funcionar no nível fácil, só sem lembrar a escolha.

#### Scenario: Jogos independentes
- **WHEN** o usuário começa uma rodada do globo no difícil
- **THEN** o jogo de bandeiras continua com a dificuldade que tinha

#### Scenario: Dado corrompido
- **WHEN** o que está guardado não pode ser lido
- **THEN** a configuração abre no nível fácil e funciona normalmente

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está bloqueado e o usuário configura e começa uma rodada
- **THEN** a rodada usa a configuração escolhida, sem erro

### Requirement: Endereço da tela aberta no globo
Ao trocar entre a configuração e a rodada, o endereço e o título da aba SHALL passar a ser os da tela aberta, sem criar uma entrada no histórico do navegador.

#### Scenario: Começar a rodada
- **WHEN** o usuário aciona "Começar" em `/jogos/mapa/configurar`
- **THEN** o endereço passa a ser `/jogos/mapa`

#### Scenario: Mudar a configuração
- **WHEN** o usuário aciona "Mudar configuração" no resultado
- **THEN** o endereço passa a ser `/jogos/mapa/configurar`

### Requirement: Acessibilidade da configuração do globo
Todos os controles SHALL ter nome acessível e ser operáveis por teclado, os grupos MUST ter rótulo, e as mudanças no número de países selecionados MUST ser anunciadas a leitores de tela.

#### Scenario: Uso só com teclado
- **WHEN** o usuário usa só Tab, Espaço, setas e Enter
- **THEN** ele consegue mudar todas as opções e acionar "Começar", sem que o rodapé cubra o controle com foco
