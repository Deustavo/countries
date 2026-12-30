# map-globe Specification

## Purpose

Jogo "Países no mapa": o usuário vê uma bandeira e um nome, encontra o país num globo 3D que gira e dá zoom, e recebe feedback imediato, em rodadas sorteadas do conjunto escolhido na configuração.

## Requirements

### Requirement: Pergunta no globo
Cada pergunta SHALL mostrar, acima de um globo terrestre com os países desenhados, a bandeira e o nome de um país do conjunto configurado, conforme a opção "Mostrar na pergunta". O usuário SHALL responder selecionando um país no globo e confirmando a escolha. O globo MUST NOT mostrar nomes de países antes da resposta.

#### Scenario: Pergunta exibida
- **WHEN** uma rodada no nível fácil começa
- **THEN** a tela mostra uma bandeira, o nome do país e o globo inteiro, com todos os países da mesma aparência, sem destaque para a resposta

#### Scenario: Só a bandeira
- **WHEN** a configuração é "Só a bandeira"
- **THEN** a pergunta mostra a bandeira sem o nome, e o texto alternativo dela não revela o país

#### Scenario: Só o nome
- **WHEN** a configuração é "Só o nome"
- **THEN** a pergunta mostra o nome sem a bandeira

### Requirement: Girar o globo
O usuário SHALL poder girar o globo em qualquer direção, arrastando com o mouse ou com um dedo. O norte MUST continuar para cima. Arrastar MUST NOT contar como resposta.

#### Scenario: Arrastar
- **WHEN** o usuário arrasta o globo com o dedo sobre o Brasil
- **THEN** o globo gira junto com o dedo, e nenhuma resposta é dada

#### Scenario: Página parada
- **WHEN** o usuário arrasta o globo na vertical no celular
- **THEN** só o globo se move, e a página não rola

### Requirement: Zoom do globo
O usuário SHALL poder aproximar e afastar o globo com a roda do mouse, com a pinça e com os botões "Aproximar" e "Afastar". O zoom MUST ter limites: do globo inteiro na tela até perto o bastante para ver os países pequenos. Dar zoom MUST NOT contar como resposta.

#### Scenario: Pinça
- **WHEN** o usuário afasta dois dedos sobre o globo
- **THEN** o globo se aproxima no ponto entre os dedos, a página não muda de escala, e nenhuma resposta é dada

#### Scenario: Roda do mouse
- **WHEN** o usuário gira a roda do mouse com o cursor sobre a Itália
- **THEN** o globo se aproxima, e a Itália continua sob o cursor

#### Scenario: Limites
- **WHEN** o usuário aciona "Afastar" várias vezes
- **THEN** o zoom para quando o globo inteiro aparece

### Requirement: Selecionar antes de responder
Tocar ou clicar num país SHALL só selecioná-lo, com um destaque próprio, diferente do verde e do vermelho do resultado. Só um país MUST ficar selecionado por vez. A seleção MUST NOT gastar tentativa nem revelar o nome do país ou se ele está certo.

#### Scenario: Primeiro toque
- **WHEN** o usuário toca no Paraguai
- **THEN** o Paraguai fica destacado, "Confirmar" fica disponível, e nenhuma tentativa é gasta

#### Scenario: Trocar a seleção
- **WHEN** o Paraguai está selecionado e o usuário toca na Bolívia
- **THEN** só a Bolívia fica selecionada, e nenhuma resposta é dada

#### Scenario: Girar com um país selecionado
- **WHEN** o usuário gira o globo ou dá zoom com um país selecionado
- **THEN** o país continua selecionado

#### Scenario: Seleção sem nome
- **WHEN** um país está selecionado
- **THEN** nenhum texto, visível ou lido por leitor de tela, diz qual é

### Requirement: Confirmar a resposta
A resposta SHALL valer só quando o usuário acionar "Confirmar" ou tocar de novo no país selecionado. Um segundo toque logo em seguida, como num toque duplo, MUST NOT confirmar. Sem país selecionado, "Confirmar" MUST ficar indisponível. Depois da resposta, a seleção SHALL ser desfeita.

#### Scenario: Botão
- **WHEN** a Bolívia está selecionada e o usuário aciona "Confirmar"
- **THEN** a Bolívia é avaliada como resposta

#### Scenario: Segundo toque
- **WHEN** a Bolívia está selecionada há mais de meio segundo e o usuário toca nela de novo
- **THEN** a Bolívia é avaliada como resposta

#### Scenario: Toque duplo sem querer
- **WHEN** o usuário toca duas vezes seguidas e rápidas na Bolívia, sem ela estar selecionada
- **THEN** ela fica selecionada, e nenhuma resposta é dada

#### Scenario: Nada selecionado
- **WHEN** uma pergunta acaba de aparecer
- **THEN** "Confirmar" aparece indisponível, e acioná-lo não faz nada

### Requirement: Seleção tolerante do país
Um toque em terra SHALL selecionar o país daquele ponto. No mar, ele SHALL selecionar o país mais próximo dentro de uma tolerância pequena, maior para o dedo que para o mouse; além dela, MUST NOT mudar a seleção. Tocar fora do globo ou em área sem país definido também MUST NOT mudá-la.

#### Scenario: Perto do litoral
- **WHEN** o usuário toca com o dedo no mar, logo ao lado do litoral do Brasil
- **THEN** o Brasil é selecionado

#### Scenario: Meio do oceano
- **WHEN** o usuário toca no meio do Atlântico
- **THEN** nada acontece, e o país selecionado, se houver, continua selecionado

#### Scenario: País que cruza a linha da data
- **WHEN** o usuário toca no extremo leste da Rússia, além do meridiano de 180°
- **THEN** a Rússia é selecionada

### Requirement: Marcador de países pequenos
Um país do conjunto pequeno demais para ser tocado no zoom atual SHALL aparecer com um marcador, que o seleciona. O marcador SHALL sumir quando o país fica grande o bastante na tela. Todo país do conjunto MUST poder ser selecionado em algum zoom, no mouse e no toque.

#### Scenario: Vaticano
- **WHEN** o Vaticano está no conjunto e o usuário aproxima a Itália e toca no marcador dele
- **THEN** o Vaticano é selecionado, e não a Itália

#### Scenario: País em volta do marcador
- **WHEN** o usuário toca na Itália, longe dos marcadores
- **THEN** a Itália é selecionada

#### Scenario: Território sem contorno no mapa
- **WHEN** Tuvalu está no conjunto
- **THEN** ele aparece como marcador na posição dele, e pode ser selecionado

#### Scenario: Fora do conjunto
- **WHEN** a rodada é do nível fácil, que não tem o Vaticano
- **THEN** o globo não mostra o marcador do Vaticano

### Requirement: Tentativas por pergunta
Um país errado SHALL manter a pergunta aberta enquanto restarem tentativas, até o limite da configuração, se houver. A pergunta MUST contar como erro só quando a última tentativa falhar ou o usuário acionar "Não sei". Um acerto em qualquer tentativa MUST contar como acerto. A contagem SHALL recomeçar a cada pergunta.

#### Scenario: Primeiro erro
- **WHEN** o limite é 3, o país é a Bolívia e o usuário confirma o Paraguai
- **THEN** o Paraguai fica vermelho, um aviso diz que o usuário escolheu o Paraguai e que restam 2 tentativas, e a pergunta continua aberta

#### Scenario: Acerto depois de errar
- **WHEN** o usuário erra a primeira tentativa e acerta a segunda
- **THEN** a pergunta conta como acerto no progresso e no resultado

#### Scenario: Tocar de novo no mesmo erro
- **WHEN** o usuário toca de novo num país que já errou nesta pergunta
- **THEN** ele não é selecionado, e nenhuma tentativa é gasta

#### Scenario: Não sei
- **WHEN** o usuário aciona "Não sei", com ou sem um país selecionado
- **THEN** a pergunta conta como erro, e o globo mostra a resposta

#### Scenario: Tentativas infinitas
- **WHEN** as tentativas são infinitas e o usuário erra 5 países
- **THEN** a pergunta continua aberta, e o aviso diz que ele pode tentar de novo

### Requirement: Feedback da resposta
Quando a pergunta termina, o jogo SHALL pintar de verde o país certo, manter em vermelho os errados e mostrar um painel com o resultado, o nome do país certo e "Continuar". Em caso de erro, o globo SHALL girar e aproximar até o país certo. Enquanto o painel está aberto, o globo MUST poder ser girado e MUST NOT aceitar respostas.

#### Scenario: Acerto
- **WHEN** o usuário confirma o país certo
- **THEN** ele fica verde, e o painel positivo mostra o nome dele

#### Scenario: Erro
- **WHEN** o usuário gasta a última tentativa confirmando o Brasil, e o certo é o Azerbaijão
- **THEN** o painel diz que ele escolheu o Brasil e que o certo é o Azerbaijão, e o globo gira até o Azerbaijão, em verde

#### Scenario: Resposta visível no celular
- **WHEN** o globo termina de girar até a resposta em uma tela de 320 × 568 px
- **THEN** o país certo está visível, sem ser coberto pelo painel

#### Scenario: Próxima pergunta
- **WHEN** o usuário aciona "Continuar"
- **THEN** as cores do globo voltam ao normal, e ele se afasta até aparecer inteiro

### Requirement: Rodada do globo
Cada rodada SHALL ter o número de perguntas da configuração, limitado ao tamanho do conjunto, com países distintos sorteados dele. O cabeçalho SHALL mostrar o progresso, e o fim da rodada, os acertos, os países errados com bandeira e nome e as ações "Jogar novamente", "Mudar configuração" e "Voltar ao início".

#### Scenario: Rodada de 10
- **WHEN** o usuário joga uma rodada do nível fácil até o fim, com 7 acertos
- **THEN** foram 10 países diferentes, e o resultado mostra "7 de 10 acertos" e os 3 países errados

#### Scenario: Jogar novamente
- **WHEN** o usuário aciona "Jogar novamente"
- **THEN** uma nova rodada começa com a mesma configuração e um novo sorteio

#### Scenario: Mudar configuração
- **WHEN** o usuário aciona "Mudar configuração"
- **THEN** a configuração abre, preenchida com a da rodada

### Requirement: Rodada infinita no globo
Com o tamanho "Infinita", a rodada SHALL trazer uma pergunta a cada "Continuar" até o usuário acionar "Encerrar" ou sair, com o número da pergunta e os acertos no lugar do progresso. Um país MUST NOT se repetir nas 10 perguntas seguintes ou, em conjuntos com menos de 20 países, na metade do conjunto. "Encerrar" MUST ficar indisponível até a primeira resposta.

#### Scenario: Passar do tamanho do conjunto
- **WHEN** o conjunto tem 4 países e o usuário responde a 4 perguntas e continua
- **THEN** a 5ª pergunta aparece, com um país diferente dos 2 anteriores

#### Scenario: Encerrar
- **WHEN** o usuário está na 12ª pergunta, sem resposta, e aciona "Encerrar"
- **THEN** o resultado mostra "N de 11 acertos"

### Requirement: Sair da rodada do globo
O jogo SHALL oferecer uma ação para sair a qualquer momento. Com a rodada em andamento, ela MUST pedir confirmação; no resultado, MUST sair direto.

#### Scenario: Abandonar
- **WHEN** o usuário aciona o botão de fechar durante a rodada e confirma
- **THEN** o site volta para a página inicial

#### Scenario: Continuar jogando
- **WHEN** o usuário aciona o botão de fechar e cancela
- **THEN** a rodada segue na mesma pergunta, com o globo na mesma posição

### Requirement: Globo pelo teclado
O globo SHALL ser operável por teclado: as setas giram, "+" e "-" dão zoom, e Enter seleciona o país sob uma mira no centro, visível com o foco no globo, ou o confirma, se já estiver selecionado. Os outros controles MUST ser elementos nativos com nome acessível. A seleção, sem o nome, o resultado e os avisos de tentativa MUST ser anunciados a leitores de tela.

#### Scenario: Responder sem mouse
- **WHEN** o usuário leva o foco ao globo, põe o país sob a mira com as setas e pressiona Enter duas vezes, com um intervalo
- **THEN** o primeiro Enter seleciona o país, e o segundo dá a resposta

#### Scenario: Continuar pelo teclado
- **WHEN** o painel de resultado aparece
- **THEN** o foco vai para "Continuar", e Enter avança para a próxima pergunta

#### Scenario: Enter mantido pressionado
- **WHEN** o usuário seleciona um país com Enter e mantém a tecla pressionada
- **THEN** o país fica selecionado, sem ser confirmado

#### Scenario: Enter mantido depois da resposta
- **WHEN** o usuário confirma com Enter e mantém a tecla pressionada
- **THEN** o painel continua na tela até um novo acionamento

### Requirement: Globo com movimento reduzido
Quando o sistema do usuário pede movimento reduzido, o globo MUST NOT girar sozinho nem por inércia, e as mudanças de posição e de zoom feitas pelo jogo MUST ser imediatas.

#### Scenario: Mostrar a resposta
- **WHEN** o usuário com movimento reduzido erra a pergunta
- **THEN** o globo aparece imediatamente com o país certo à vista

### Requirement: Carregamento do globo
Enquanto o globo carrega, a tela SHALL mostrar a pergunta e um aviso de carregamento. Se ele não puder ser mostrado, a tela SHALL explicar o problema e oferecer "Tentar de novo" e a saída, sem ficar em branco.

#### Scenario: Conexão lenta
- **WHEN** o mapa ainda está sendo baixado
- **THEN** a tela mostra "Carregando o globo…", e nenhuma resposta é aceita

#### Scenario: Falha ao baixar
- **WHEN** o mapa não pode ser baixado e o usuário aciona "Tentar de novo" com a conexão de volta
- **THEN** o globo aparece, e a rodada segue na mesma pergunta

#### Scenario: Navegador sem 3D
- **WHEN** o navegador não consegue desenhar em 3D
- **THEN** a tela diz que não foi possível mostrar o globo, e o usuário consegue sair

### Requirement: Globo em qualquer tela
A pergunta SHALL caber na tela sem rolagem, em telas a partir de 320 × 568 px, em pé ou deitadas. Quando o tamanho da tela muda, o globo SHALL se ajustar e manter a posição.

#### Scenario: Celular pequeno
- **WHEN** uma pergunta com um nome longo, como "São Vicente e Granadinas", aparece em 320 × 568 px
- **THEN** a bandeira, o nome inteiro, os botões e o globo ficam visíveis, sem rolagem

#### Scenario: Virar o celular
- **WHEN** o usuário vira o celular durante uma pergunta
- **THEN** o globo se ajusta ao novo formato, e a pergunta continua a mesma

### Requirement: Áreas em disputa
O mapa SHALL seguir as fronteiras da fonte de dados, e uma área em disputa sem entrada no catálogo MUST contar para o país reconhecido pela ONU, com a mesma cor e o mesmo resultado ao toque.

#### Scenario: Somalilândia
- **WHEN** a pergunta é a Somália e o usuário seleciona a Somalilândia e confirma
- **THEN** a pergunta conta como acerto

#### Scenario: Kosovo
- **WHEN** a pergunta é a Sérvia e o usuário seleciona o Kosovo, que está no catálogo, e confirma
- **THEN** a resposta avaliada é o Kosovo, e a tentativa conta como erro
