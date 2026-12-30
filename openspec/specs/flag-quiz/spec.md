# flag-quiz Specification

## Purpose

Jogo de múltipla escolha no estilo Duolingo para memorizar as bandeiras: o usuário vê uma bandeira, escolhe o país correto e recebe feedback imediato, em rodadas curtas sorteadas do conjunto de bandeiras escolhido na configuração.

## Requirements

### Requirement: Rodada sorteada do conjunto configurado
Cada rodada SHALL ter o número de perguntas definido na configuração (5, 10 ou 20, limitado ao tamanho do conjunto, ou sem limite, na rodada infinita), cada uma com um país sorteado aleatoriamente do conjunto configurado. Exceto na rodada infinita, os países sorteados MUST ser distintos. Em "Ligar os pares", os outros 3 países SHALL seguir as regras das opções incorretas e podem repetir países de outras perguntas.

#### Scenario: Início de rodada
- **WHEN** o usuário inicia uma rodada com a configuração padrão
- **THEN** a rodada contém 10 perguntas e nenhum país é o sorteado de mais de uma

#### Scenario: Respostas só do conjunto
- **WHEN** o usuário inicia uma rodada com um conjunto de bandeiras configurado
- **THEN** todas as respostas corretas pertencem ao conjunto, e nenhuma bandeira excluída aparece

#### Scenario: Rodadas variam
- **WHEN** o usuário joga duas rodadas seguidas
- **THEN** os países sorteados são escolhidos de novo, sem uma ordem fixa

### Requirement: Pergunta de múltipla escolha
A pergunta "Escolher o país" SHALL exibir uma bandeira e 4 opções com nomes de países, exatamente uma correta, em ordem aleatória. As opções incorretas MUST ser distintas entre si e da correta, MUST vir só do conjunto configurado e SHALL vir preferencialmente da mesma região da resposta. Bandeiras parecidas SHALL seguir a separação definida em `flag-lookalikes`.

#### Scenario: Opções exibidas
- **WHEN** uma pergunta "Escolher o país" é exibida
- **THEN** a tela mostra uma bandeira e 4 nomes de países diferentes, dos quais apenas um corresponde à bandeira

#### Scenario: Posição da resposta varia
- **WHEN** várias perguntas são exibidas
- **THEN** a opção correta não fica sempre na mesma posição

#### Scenario: Distratores só do conjunto
- **WHEN** o conjunto configurado tem só bandeiras da Oceania
- **THEN** as 4 opções de cada pergunta são de países e territórios da Oceania

#### Scenario: Conjunto mínimo
- **WHEN** o conjunto configurado tem exatamente 4 bandeiras
- **THEN** cada pergunta mostra essas 4 bandeiras como opções

#### Scenario: Bandeira parecida com a resposta
- **WHEN** a resposta é a Romênia e o conjunto configurado tem países de sobra
- **THEN** o Chade não está entre as opções

### Requirement: Bandeira não revela a resposta
Antes da resposta, a bandeira exibida MUST NOT trazer o nome do país em texto visível. O texto alternativo MUST NOT trazer o nome em nenhum momento e SHALL ser genérico (por exemplo "Bandeira a identificar").

#### Scenario: Texto alternativo neutro
- **WHEN** um leitor de tela lê a bandeira da pergunta
- **THEN** ele anuncia um texto genérico, sem o nome do país

#### Scenario: Antes de responder
- **WHEN** uma pergunta é exibida e ainda não foi respondida
- **THEN** nem a bandeira nem a decoração da página mostram o nome do país

### Requirement: Feedback de acerto
Ao selecionar a opção correta, o jogo SHALL destacar a opção em verde, mostrar uma mensagem de acerto e bloquear novas seleções naquela pergunta.

#### Scenario: Usuário acerta
- **WHEN** o usuário seleciona a opção correta
- **THEN** a opção fica destacada em verde, aparece um painel de feedback positivo com o botão "Continuar" e as demais opções ficam desabilitadas

### Requirement: Feedback de erro com animação da opção correta
Ao selecionar uma opção incorreta, o jogo SHALL marcar a escolha em vermelho, mostrar uma mensagem de erro e animar a opção correta para chamar a atenção do usuário, bloqueando novas seleções. A mensagem SHALL trazer o nome do país correto em "Escolher o país" e o nome do país da bandeira escolhida em "Escolher a bandeira".

#### Scenario: Usuário erra
- **WHEN** o usuário seleciona uma opção incorreta em "Escolher o país"
- **THEN** a opção escolhida fica vermelha, a opção correta é destacada em verde com uma animação, e aparece um painel de erro informando a resposta correta com o botão "Continuar"

#### Scenario: Usuário escolhe a bandeira errada
- **WHEN** a pergunta pede a bandeira da Romênia e o usuário escolhe a do Chade
- **THEN** a do Chade fica vermelha, a da Romênia é destacada em verde com uma animação, e o painel de erro mostra "Você escolheu: Chade"

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido (`prefers-reduced-motion`)
- **THEN** a opção correta é destacada sem animação de movimento

### Requirement: Avanço entre perguntas
O jogo SHALL avançar para a próxima pergunta somente quando o usuário acionar "Continuar" após o feedback.

#### Scenario: Continuar
- **WHEN** o usuário aciona "Continuar" após o feedback da pergunta 3
- **THEN** a pergunta 4 é exibida sem opção selecionada

### Requirement: Progresso da rodada
Durante a rodada, exceto na infinita, o jogo SHALL exibir quantas das perguntas já foram respondidas e a posição da pergunta atual, como "4 de 10". Em rodadas de até 10 perguntas, SHALL haver uma marca por pergunta, que distingue acerto, erro, atual e pendente sem depender só da cor. Em rodadas maiores, SHALL haver uma barra contínua.

#### Scenario: Progresso avança
- **WHEN** o usuário responde a 4ª pergunta de uma rodada de 10
- **THEN** a barra de progresso indica 4 de 10

#### Scenario: Rodada de outro tamanho
- **WHEN** o usuário responde a 2ª pergunta de uma rodada de 5
- **THEN** a barra de progresso indica 2 de 5

#### Scenario: Marcas de acerto e erro
- **WHEN** o usuário acertou a 1ª pergunta, errou a 2ª e está na 3ª de uma rodada de 10
- **THEN** a 1ª marca aparece cheia, a 2ª, listrada, a 3ª, com contorno destacado, e as outras 7, vazias

#### Scenario: Rodada longa
- **WHEN** a rodada tem mais de 10 perguntas
- **THEN** o progresso aparece como uma barra contínua, com a posição da pergunta ao lado

### Requirement: Tela de resultado
Ao fim da última pergunta, ou ao encerrar uma rodada infinita, o jogo SHALL exibir o número de acertos sobre o total de perguntas da rodada (na infinita, o de respondidas), a lista das bandeiras erradas com o nome correto e as ações "Jogar novamente" (nova rodada com a mesma configuração), "Mudar configuração" e "Voltar ao início". Cada país MUST aparecer na lista no máximo uma vez.

#### Scenario: Fim da rodada
- **WHEN** o usuário aciona "Continuar" após a última pergunta de uma rodada de 10
- **THEN** a tela de resultado mostra "N de 10 acertos", cada bandeira errada com seu nome correto e os botões "Jogar novamente", "Mudar configuração" e "Voltar ao início"

#### Scenario: Erros ao ligar pares
- **WHEN** o usuário tentou ligar a bandeira do Quênia ao nome "Gana" e já tinha errado o Quênia em outra pergunta
- **THEN** a lista mostra o Quênia e Gana, uma vez cada

#### Scenario: Mesma bandeira errada duas vezes
- **WHEN** o usuário erra o Japão duas vezes numa rodada infinita e a encerra
- **THEN** as duas perguntas contam no total, e o Japão aparece uma vez na lista

#### Scenario: Jogar novamente
- **WHEN** o usuário aciona "Jogar novamente"
- **THEN** uma nova rodada com a mesma configuração começa, sem passar pela tela de configuração, com o progresso zerado (na infinita, o placar)

#### Scenario: Mudar configuração
- **WHEN** o usuário aciona "Mudar configuração"
- **THEN** a tela de configuração aparece preenchida com a configuração da rodada que acabou

### Requirement: Sair da rodada
O jogo SHALL oferecer uma ação para sair da rodada e voltar à página inicial a qualquer momento. Com a rodada em andamento, ela MUST pedir confirmação antes de sair.

#### Scenario: Usuário sai
- **WHEN** o usuário aciona o botão de fechar durante a rodada
- **THEN** uma janela pergunta se ele quer abandonar a rodada, e a rodada continua como estava

#### Scenario: Abandonar
- **WHEN** o usuário aciona "Abandonar rodada" na janela
- **THEN** a folha desce e o site volta para a página inicial

#### Scenario: Continuar jogando
- **WHEN** o usuário aciona "Continuar jogando" ou pressiona Esc
- **THEN** a janela fecha e a rodada segue na mesma pergunta, com o mesmo progresso

#### Scenario: Atalhos com a janela aberta
- **WHEN** o usuário pressiona de 1 a 4 com a janela aberta
- **THEN** nenhuma opção é selecionada

### Requirement: Uso por teclado
Todos os tipos de pergunta e o botão "Continuar" SHALL ser operáveis por teclado. As teclas 1 a 4 SHALL escolher uma opção; em "Ligar os pares", 1 a 4 escolhem as bandeiras e 5 a 8, os nomes. Enter SHALL continuar após o feedback. Os números MUST NOT funcionar como atalho enquanto o usuário digita no campo de texto.

#### Scenario: Resposta pelo teclado
- **WHEN** o usuário pressiona a tecla 2 durante uma pergunta de escolher sem resposta
- **THEN** a segunda opção é selecionada e o feedback correspondente é exibido

#### Scenario: Ligar um par pelo teclado
- **WHEN** o usuário pressiona 1 e depois 7 em "Ligar os pares"
- **THEN** a primeira bandeira e o terceiro nome são avaliados como um par

#### Scenario: Escrever sem usar o mouse
- **WHEN** uma pergunta de "Escrever o nome" aparece
- **THEN** o campo já está com o foco, e o usuário pode digitar e pressionar Enter para responder

#### Scenario: Continuar pelo teclado
- **WHEN** o feedback está visível e o usuário pressiona Enter
- **THEN** o jogo avança para a próxima pergunta

#### Scenario: Enter mantido pressionado
- **WHEN** o usuário responde com Enter em "Escrever o nome" e mantém a tecla pressionada
- **THEN** o feedback continua na tela até um novo acionamento

### Requirement: Carimbo de visto
Ao responder, o jogo SHALL carimbar a pergunta com "Visto concedido", no acerto, ou "Visto negado", no erro, junto com o nome do país correto. O carimbo SHALL ficar sobre a bandeira ou, em "Escolher a bandeira", junto ao nome do país. "Ligar os pares" MUST NOT ter carimbo, porque não há um país único. O carimbo MUST ser removido ao avançar.

#### Scenario: Acerto
- **WHEN** o usuário acerta uma pergunta de "Escolher o país" ou "Escrever o nome"
- **THEN** a bandeira recebe um carimbo verde "Visto concedido" com o nome do país

#### Scenario: Erro
- **WHEN** o usuário erra uma pergunta de "Escolher o país" ou "Escrever o nome"
- **THEN** a bandeira recebe um carimbo vermelho "Visto negado" com o nome do país correto

#### Scenario: Escolher a bandeira
- **WHEN** o usuário responde a uma pergunta de "Escolher a bandeira"
- **THEN** o carimbo aparece junto ao nome do país, sem cobrir o nome nem as 4 bandeiras

#### Scenario: Próxima pergunta
- **WHEN** o usuário aciona "Continuar"
- **THEN** a nova pergunta aparece sem carimbo

#### Scenario: Carimbo com movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido
- **THEN** o carimbo aparece sem animação

### Requirement: Resultado das opções sem depender da cor
Depois da resposta, a opção correta SHALL mostrar o texto "certa", e a opção incorreta escolhida SHALL mostrar "sua resposta".

#### Scenario: Opções após um erro
- **WHEN** o usuário escolhe uma opção incorreta
- **THEN** a escolhida mostra "sua resposta", a correta mostra "certa" e as outras duas não mostram texto extra

### Requirement: Tela estável ao responder
O aparecimento do feedback e do carimbo MUST NOT deslocar o título, a bandeira ou as opções, nem mudar a altura da página. Só o canhoto da opção escolhida pode se mover, sem mudar o lugar nem o tamanho da opção, cobrir outra opção ou criar rolagem.

#### Scenario: Responder
- **WHEN** o usuário responde a uma pergunta, certa ou errada
- **THEN** título, bandeira e opções continuam na mesma posição durante e depois da animação

#### Scenario: Canhoto em tela estreita
- **WHEN** o usuário escolhe uma opção em uma tela de 320 px de largura
- **THEN** o canhoto destacado aparece inteiro, não cobre outra opção e não cria rolagem horizontal

#### Scenario: Continuar visível no celular
- **WHEN** o usuário responde a uma pergunta no celular
- **THEN** o botão "Continuar" está visível sem precisar rolar a página

### Requirement: Foco no resultado
Ao fim da rodada, o foco SHALL ir para o título da tela de resultado.

#### Scenario: Terminar a rodada
- **WHEN** o usuário aciona "Continuar" após a última pergunta
- **THEN** o título do resultado recebe o foco, e um leitor de tela o anuncia

### Requirement: Opções visíveis com o feedback em celulares pequenos
Em telas a partir de 320 × 568 px, quando os nomes das opções cabem em uma linha, o painel de feedback MUST NOT cobrir as opções, sem que o usuário precise rolar a página.

#### Scenario: Errar em um celular pequeno
- **WHEN** o usuário erra uma pergunta com nomes curtos em uma tela de 320 × 568 px
- **THEN** as 4 opções e o botão "Continuar" ficam visíveis ao mesmo tempo

### Requirement: Saída sem confirmação no resultado
Na tela de resultado, as ações de sair SHALL voltar à página inicial sem pedir confirmação.

#### Scenario: Sair pelo resultado
- **WHEN** o usuário aciona o botão de fechar ou "Voltar ao início" no resultado
- **THEN** a folha desce e o site volta para a página inicial, sem janela de confirmação

### Requirement: Mistura de tipos na rodada
A rodada SHALL distribuir por igual os tipos de pergunta marcados na configuração, em ordem aleatória. A quantidade de perguntas de dois tipos marcados MUST NOT diferir em mais de uma.

#### Scenario: Rodada de 10 com os quatro tipos
- **WHEN** o usuário inicia uma rodada de 10 perguntas com os quatro tipos marcados
- **THEN** cada tipo aparece 2 ou 3 vezes

#### Scenario: Ordem varia
- **WHEN** o usuário joga várias rodadas
- **THEN** a ordem dos tipos não é sempre a mesma

### Requirement: Pergunta de escolher a bandeira
A pergunta "Escolher a bandeira" SHALL exibir o nome de um país e 4 bandeiras, exatamente uma correta, em ordem aleatória. As incorretas SHALL seguir as mesmas regras das opções de "Escolher o país". Antes da resposta, cada bandeira MUST ter um nome acessível genérico e distinto, como "Bandeira 1".

#### Scenario: Bandeiras exibidas
- **WHEN** a pergunta é exibida
- **THEN** a tela mostra o nome de um país e 4 bandeiras diferentes, e só uma é a dele

#### Scenario: Usuário acerta
- **WHEN** o usuário escolhe a bandeira correta
- **THEN** ela fica destacada em verde com o texto "certa", e aparece o feedback positivo com "Continuar"

#### Scenario: Leitor de tela antes da resposta
- **WHEN** um leitor de tela percorre as bandeiras de uma pergunta ainda não respondida
- **THEN** ele anuncia "Bandeira 1" a "Bandeira 4", sem nomes de países

### Requirement: Pergunta de escrever o nome
A pergunta "Escrever o nome" SHALL exibir uma bandeira, um campo de texto e as ações "Verificar" e "Não sei". A resposta MUST ser avaliada só quando o usuário acionar uma das duas ações ou pressionar Enter no campo. O campo MUST NOT sugerir nomes de países.

#### Scenario: Resposta certa
- **WHEN** a bandeira é a do Japão e o usuário escreve "Japão" e pressiona Enter
- **THEN** aparece o feedback positivo, e o campo mantém o texto e não aceita mais mudanças

#### Scenario: Resposta errada
- **WHEN** a bandeira é a do Japão e o usuário escreve "China" na última tentativa e aciona "Verificar"
- **THEN** o campo é marcado como errado e não aceita mais mudanças, e o feedback mostra "Resposta correta: Japão"

#### Scenario: Campo vazio
- **WHEN** o campo está vazio ou só tem espaços e o usuário aciona "Verificar" ou pressiona Enter
- **THEN** nada é avaliado, e a pergunta continua aberta

#### Scenario: Não sei
- **WHEN** o usuário aciona "Não sei", mesmo com tentativas restantes
- **THEN** a pergunta conta como erro, e o feedback mostra o nome correto

### Requirement: Correção do nome escrito
A correção SHALL ignorar maiúsculas, acentos, pontuação, hífens e espaços a mais, e SHALL aceitar o nome principal e os outros nomes do país no catálogo, em português ou em inglês. Qualquer outra diferença MUST contar como tentativa errada.

#### Scenario: Sem acentos nem maiúsculas
- **WHEN** a resposta é São Tomé e Príncipe e o usuário escreve "sao tome e principe"
- **THEN** a resposta conta como acerto

#### Scenario: Hífen no lugar de espaço
- **WHEN** a resposta é Guiné-Bissau e o usuário escreve "guine bissau"
- **THEN** a resposta conta como acerto

#### Scenario: Outro nome comum
- **WHEN** a resposta é Países Baixos e o usuário escreve "Holanda"
- **THEN** a resposta conta como acerto, e o feedback informa que o nome usado no jogo é "Países Baixos"

#### Scenario: Nome em inglês
- **WHEN** a resposta é Alemanha e o usuário escreve "germany"
- **THEN** a resposta conta como acerto, e o feedback informa que o nome usado no jogo é "Alemanha"

#### Scenario: Nome igual nos dois idiomas
- **WHEN** a resposta é Argentina e o usuário escreve "Argentina"
- **THEN** a resposta conta como acerto, sem informar outro nome

#### Scenario: Nome incompleto
- **WHEN** a resposta é Guiné-Bissau e o usuário escreve "Guiné"
- **THEN** a resposta conta como tentativa errada

#### Scenario: Erro de digitação
- **WHEN** a resposta é Brasil e o usuário escreve "Brasl"
- **THEN** a resposta conta como tentativa errada

### Requirement: Pergunta de ligar os pares
A pergunta "Ligar os pares" SHALL exibir 4 bandeiras diferentes numa coluna e os nomes dos mesmos 4 países na outra, cada coluna em ordem aleatória própria. Os 4 países MUST vir do conjunto configurado. Antes de ligadas, as bandeiras MUST ter nomes acessíveis genéricos e distintos.

#### Scenario: Colunas exibidas
- **WHEN** a pergunta é exibida
- **THEN** a tela mostra 4 bandeiras e 4 nomes, e cada bandeira tem exatamente um nome correspondente

#### Scenario: Selecionar e trocar
- **WHEN** o usuário aciona uma bandeira e depois outra bandeira
- **THEN** só a segunda fica selecionada, e nada é avaliado

#### Scenario: Desfazer a seleção
- **WHEN** o usuário aciona de novo o item que está selecionado
- **THEN** ele deixa de estar selecionado

### Requirement: Avaliação par a par
Ao selecionar um item de cada coluna, em qualquer ordem, o jogo SHALL avaliar o par na hora. O par certo SHALL ficar ligado e indisponível, identificado nos dois itens sem depender só da cor. O par errado SHALL ser sinalizado e desfeito, para o usuário tentar de novo.

#### Scenario: Par certo
- **WHEN** o usuário aciona a bandeira do Quênia e depois o nome "Quênia"
- **THEN** os dois ficam verdes, com a mesma letra de identificação, e não podem mais ser escolhidos

#### Scenario: Começar pelo nome
- **WHEN** o usuário aciona o nome "Quênia" e depois a bandeira do Quênia
- **THEN** o par é ligado do mesmo jeito

#### Scenario: Par errado
- **WHEN** o usuário aciona a bandeira do Quênia e depois o nome "Gana"
- **THEN** os dois são marcados em vermelho e tremem, o erro é anunciado a leitores de tela, e os dois podem ser escolhidos de novo

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido e ele liga um par errado
- **THEN** os dois itens são marcados em vermelho sem tremer

#### Scenario: Tela estável
- **WHEN** o usuário liga um par, certo ou errado, ou completa a pergunta
- **THEN** o título e as duas colunas continuam na mesma posição

### Requirement: Resultado da pergunta de ligar os pares
A pergunta "Ligar os pares" SHALL terminar quando os 4 pares estiverem ligados. Ela MUST contar como uma única pergunta e como acerto só se nenhum par errado tiver sido tentado.

#### Scenario: Sem erros
- **WHEN** o usuário liga os 4 pares sem errar
- **THEN** aparece o feedback positivo com "Continuar", e a pergunta conta como acerto

#### Scenario: Com erros
- **WHEN** o usuário tenta 2 pares errados antes de completar os 4
- **THEN** o feedback informa que foram 2 erros, e a pergunta conta como erro

### Requirement: Tentativas ao escrever o nome
Em "Escrever o nome", um nome errado SHALL manter a pergunta aberta enquanto restarem tentativas, até o limite da configuração, se houver. A pergunta MUST contar como erro só quando a última tentativa falhar ou o usuário acionar "Não sei". Um acerto em qualquer tentativa MUST contar como acerto. A contagem SHALL recomeçar a cada pergunta.

#### Scenario: Primeiro erro
- **WHEN** o limite é 3, a bandeira é a do Japão e o usuário escreve "China" e aciona "Verificar"
- **THEN** a pergunta continua aberta, com o aviso de que o nome está errado e de que restam 2 tentativas

#### Scenario: Acerto depois de errar
- **WHEN** o usuário erra a primeira tentativa e escreve o nome certo na segunda
- **THEN** aparece o feedback positivo, e a pergunta conta como acerto no progresso e no resultado

#### Scenario: Tentativas esgotadas
- **WHEN** o limite é 3 e o usuário escreve um terceiro nome errado
- **THEN** a pergunta conta como erro, o feedback mostra o nome correto e o país entra uma vez na lista de erros do resultado

#### Scenario: Uma tentativa
- **WHEN** o limite é 1 e o usuário escreve um nome errado
- **THEN** a pergunta conta como erro na hora

#### Scenario: Próxima pergunta de escrever
- **WHEN** o usuário gastou 2 das 3 tentativas numa pergunta e chega a outra pergunta "Escrever o nome"
- **THEN** ela começa com 3 tentativas

#### Scenario: Sem limite de tentativas
- **WHEN** as tentativas são infinitas e o usuário escreve um nome errado
- **THEN** a pergunta continua aberta, com o aviso de que o nome está errado e de que ele pode tentar de novo

### Requirement: Envio que não gasta tentativa
Um envio vazio, ou de um nome errado já tentado na mesma pergunta, MUST NOT gastar tentativa. A comparação com os já tentados SHALL ignorar maiúsculas, acentos e pontuação, como a correção.

#### Scenario: Mesmo nome de novo
- **WHEN** o usuário já errou com "China" e envia "china"
- **THEN** o número de tentativas restantes não muda, e o aviso de erro continua na tela

#### Scenario: Enter mantido pressionado ao errar
- **WHEN** o usuário envia um nome errado com Enter e mantém a tecla pressionada
- **THEN** só uma tentativa é gasta

### Requirement: Aviso de tentativa errada
Enquanto a pergunta está aberta, o jogo SHALL mostrar junto ao campo quantas tentativas restam, ou que são infinitas. Um nome errado SHALL deixar o campo marcado como errado até o usuário escrever de novo e fazê-lo tremer, exceto com movimento reduzido. Se ainda há tentativas, o campo SHALL ser esvaziado e receber o foco; senão, SHALL manter o nome. O aviso MUST NOT depender só da cor, MUST ser anunciado a leitores de tela e MUST NOT revelar o nome do país.

#### Scenario: Antes da primeira tentativa
- **WHEN** a pergunta aparece com o limite em 3
- **THEN** a tela informa que o usuário tem 3 tentativas

#### Scenario: Corrigir o texto
- **WHEN** o usuário errou com "Brasl" e começa a escrever outro nome
- **THEN** o campo deixa de estar marcado como errado, e o número de tentativas restantes continua visível

#### Scenario: Campo treme no erro
- **WHEN** o usuário envia um nome errado, na última tentativa ou antes dela
- **THEN** o campo treme uma vez

#### Scenario: Sem tremor
- **WHEN** o usuário aciona "Não sei", ou envia um nome errado com movimento reduzido ativado no sistema
- **THEN** o campo não treme

#### Scenario: Verificar com o mouse
- **WHEN** o usuário aciona "Verificar" com um nome errado e ainda há tentativas
- **THEN** o campo fica vazio e recebe o foco

#### Scenario: Resposta ainda escondida
- **WHEN** o usuário erra uma tentativa que não é a última
- **THEN** não aparecem o nome do país, o carimbo nem o botão "Continuar", e o progresso da rodada não muda

#### Scenario: Tela estável entre tentativas
- **WHEN** o usuário erra uma tentativa, com ou sem outras restantes
- **THEN** o título, a bandeira, o campo e os botões continuam na mesma posição

#### Scenario: Última tentativa
- **WHEN** o usuário envia "China" na última tentativa, e o nome está errado
- **THEN** "China" continua no campo, marcado como errado

#### Scenario: Desistir depois de errar
- **WHEN** o usuário errou com "China" e, sem escrever de novo, aciona "Não sei"
- **THEN** o campo continua vazio

### Requirement: Rodada infinita
Com o tamanho "Infinita", a rodada SHALL trazer uma nova pergunta a cada "Continuar", sem limite de perguntas, até o usuário encerrar ou sair. Um erro MUST NOT terminar a rodada. As perguntas SHALL seguir a mesma configuração e as mesmas regras de opções dos outros tamanhos.

#### Scenario: Passar do tamanho do conjunto
- **WHEN** o conjunto tem 4 bandeiras e o usuário responde a 4 perguntas e aciona "Continuar"
- **THEN** a 5ª pergunta aparece, com uma bandeira do mesmo conjunto

#### Scenario: Errar
- **WHEN** o usuário erra uma pergunta e aciona "Continuar"
- **THEN** a próxima pergunta aparece normalmente

#### Scenario: Configuração respeitada
- **WHEN** a configuração tem só a Oceania e só o tipo "Escolher o país"
- **THEN** todas as perguntas são desse tipo, só com países e territórios da Oceania

### Requirement: Repetição de bandeiras na rodada infinita
Na rodada infinita, um país já sorteado SHALL poder ser sorteado de novo, mesmo antes de todos os outros aparecerem. O país sorteado MUST ser diferente dos sorteados nas últimas 10 perguntas ou, em conjuntos com menos de 20 bandeiras, nas últimas perguntas em número igual à metade do conjunto, arredondada para baixo.

#### Scenario: Bandeira volta
- **WHEN** o usuário joga uma rodada infinita longa
- **THEN** países já perguntados voltam a ser sorteados, sem uma ordem fixa

#### Scenario: Sem repetição próxima
- **WHEN** o conjunto tem 20 bandeiras ou mais e o Japão é o país sorteado de uma pergunta
- **THEN** ele não é o sorteado de nenhuma das 10 perguntas seguintes

#### Scenario: Conjunto mínimo
- **WHEN** o conjunto tem 4 bandeiras e o Japão é o país sorteado de uma pergunta
- **THEN** ele não é o sorteado de nenhuma das 2 perguntas seguintes

### Requirement: Encerrar a rodada infinita
Durante a rodada infinita, o jogo SHALL oferecer a ação "Encerrar", que leva à tela de resultado sem pedir confirmação. Uma pergunta ainda não respondida MUST NOT contar no resultado. "Encerrar" MUST ficar indisponível até a primeira resposta e MUST NOT aparecer nos outros tamanhos de rodada.

#### Scenario: Encerrar com o feedback na tela
- **WHEN** o usuário responde à 12ª pergunta e aciona "Encerrar"
- **THEN** o resultado mostra "N de 12 acertos"

#### Scenario: Encerrar no meio de uma pergunta
- **WHEN** o usuário está na 12ª pergunta, sem terminar de respondê-la, e aciona "Encerrar"
- **THEN** o resultado mostra "N de 11 acertos", e a 12ª não entra na lista de erros

#### Scenario: Antes da primeira resposta
- **WHEN** a rodada infinita acabou de começar
- **THEN** "Encerrar" aparece indisponível, e acioná-lo não faz nada

#### Scenario: Rodada com tamanho definido
- **WHEN** o usuário joga uma rodada de 10 perguntas
- **THEN** não há ação "Encerrar"

### Requirement: Placar da rodada infinita
Durante a rodada infinita, o jogo SHALL mostrar o número da pergunta atual e quantos acertos o usuário já tem, no lugar da barra de progresso e da posição sobre o total. O placar MUST caber no cabeçalho em telas de 320 px, sem rolagem horizontal, mesmo com 3 dígitos em cada número.

#### Scenario: Placar avança
- **WHEN** o usuário acertou 9 das 11 primeiras perguntas e está na 12ª
- **THEN** o cabeçalho mostra "Pergunta 12" e "9 acertos", sem barra de progresso

#### Scenario: Um acerto
- **WHEN** o usuário tem só um acerto
- **THEN** o cabeçalho mostra "1 acerto"

#### Scenario: Acerto na pergunta atual
- **WHEN** o usuário acerta a pergunta atual
- **THEN** o número de acertos aumenta já durante o feedback, sem deslocar nada na tela

### Requirement: Opções em forma de bilhete
As opções de "Escolher o país" e "Escolher a bandeira" e os blocos de "Ligar os pares" SHALL ter a forma de um bilhete: recortes nas bordas e um canhoto com o número do atalho, separado do resto por um picote.

#### Scenario: Opções com texto
- **WHEN** uma pergunta de "Escolher o país" é exibida
- **THEN** cada opção é um bilhete com o canhoto à esquerda, com o número de 1 a 4, e o nome do país à direita do picote

#### Scenario: Opções com bandeira
- **WHEN** uma pergunta de "Escolher a bandeira" é exibida
- **THEN** cada opção é um bilhete com a bandeira em cima e o canhoto com o número embaixo do picote

#### Scenario: Blocos de pares
- **WHEN** uma pergunta de "Ligar os pares" é exibida
- **THEN** cada bandeira e cada nome é um bilhete com o canhoto à esquerda, com o número de 1 a 8

### Requirement: Canhoto destacado na escolha
Quando o usuário escolhe uma opção, o canhoto dela SHALL se separar do resto do bilhete, deixando um vão visível no picote. O canhoto das opções não escolhidas MUST continuar preso. A separação é decorativa: MUST NOT ser a única indicação da escolha nem mudar o nome acessível.

#### Scenario: Acertar
- **WHEN** o usuário escolhe a opção correta, por clique ou pelo número no teclado
- **THEN** o canhoto dela se destaca, o bilhete fica verde e os outros três continuam inteiros

#### Scenario: Errar
- **WHEN** o usuário escolhe uma opção incorreta
- **THEN** o canhoto da escolhida se destaca e o bilhete fica vermelho, enquanto a opção correta fica verde e inteira

#### Scenario: Próxima pergunta
- **WHEN** o usuário aciona "Continuar"
- **THEN** todos os bilhetes da nova pergunta aparecem inteiros

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido e ele escolhe uma opção
- **THEN** o canhoto aparece já separado, sem animação

### Requirement: Canhoto nos pares
Em "Ligar os pares", o canhoto SHALL ficar destacado enquanto o bloco está selecionado ou ligado, e MUST voltar a ficar preso quando a seleção é desfeita ou o par está errado.

#### Scenario: Selecionar e desfazer
- **WHEN** o usuário seleciona uma bandeira e depois desfaz a seleção
- **THEN** o canhoto dela se destaca e depois volta ao lugar

#### Scenario: Par certo
- **WHEN** o usuário liga uma bandeira ao nome correto
- **THEN** os dois blocos ficam com o canhoto destacado, e os canhotos mostram a mesma letra

#### Scenario: Par errado
- **WHEN** o usuário liga uma bandeira a um nome incorreto
- **THEN** os dois blocos são marcados como errados, com o canhoto preso, e podem ser escolhidos de novo

### Requirement: Destaque do nome perguntado
Em "Escolher a bandeira", o nome do país SHALL ser o maior texto da tela, centralizado na sua área, no celular e no desktop. O tamanho SHALL se ajustar à largura disponível, e nenhuma palavra MUST ser cortada ou dividida entre linhas.

#### Scenario: Nome curto
- **WHEN** a pergunta pede a bandeira do Peru, em uma tela de 390 ou 1280 px de largura
- **THEN** o nome aparece em uma linha, com pelo menos o dobro do tamanho do título da pergunta

#### Scenario: Nome longo
- **WHEN** a pergunta pede a bandeira da República Democrática do Congo em uma tela de 320 px de largura
- **THEN** o nome quebra só entre as palavras, continua maior que o título e não cria rolagem horizontal
