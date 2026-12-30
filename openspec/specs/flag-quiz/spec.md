# flag-quiz Specification

## Purpose

Jogo de múltipla escolha no estilo Duolingo para memorizar as bandeiras: o usuário vê uma bandeira, escolhe o país correto e recebe feedback imediato, em rodadas curtas sorteadas do conjunto de bandeiras escolhido na configuração.

## Requirements

### Requirement: Rodada sorteada do conjunto configurado
Cada rodada SHALL ter o número de perguntas definido na configuração (5, 10, 20 ou todas as bandeiras do conjunto, limitado ao tamanho do conjunto), cada uma com um país sorteado aleatoriamente do conjunto configurado. Os países sorteados MUST ser distintos. Em "Ligar os pares", os outros 3 países SHALL seguir as regras das opções incorretas e podem repetir países de outras perguntas.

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
A pergunta "Escolher o país" SHALL exibir uma bandeira e 4 opções com nomes de países, exatamente uma correta, em ordem aleatória. As opções incorretas MUST ser distintas entre si e da correta, MUST vir só do conjunto configurado e SHALL vir preferencialmente da mesma região da resposta.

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
Durante a rodada, o jogo SHALL exibir quantas das perguntas já foram respondidas e a posição da pergunta atual, como "4 de 10". Em rodadas de até 10 perguntas, SHALL haver uma marca por pergunta, que distingue acerto, erro, atual e pendente sem depender só da cor. Em rodadas maiores, SHALL haver uma barra contínua.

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
Ao fim da última pergunta, o jogo SHALL exibir o número de acertos sobre o total da rodada, a lista das bandeiras erradas com o nome correto e as ações "Jogar novamente" (nova rodada com a mesma configuração), "Mudar configuração" e "Voltar ao início". Cada país MUST aparecer na lista no máximo uma vez.

#### Scenario: Fim da rodada
- **WHEN** o usuário aciona "Continuar" após a última pergunta de uma rodada de 10
- **THEN** a tela de resultado mostra "N de 10 acertos", cada bandeira errada com seu nome correto e os botões "Jogar novamente", "Mudar configuração" e "Voltar ao início"

#### Scenario: Erros ao ligar pares
- **WHEN** o usuário tentou ligar a bandeira do Quênia ao nome "Gana" e já tinha errado o Quênia em outra pergunta
- **THEN** a lista mostra o Quênia e Gana, uma vez cada

#### Scenario: Jogar novamente
- **WHEN** o usuário aciona "Jogar novamente"
- **THEN** uma nova rodada com a mesma configuração começa, sem passar pela tela de configuração, com a barra de progresso zerada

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
O aparecimento do feedback e do carimbo MUST NOT deslocar o título, a bandeira ou as opções, nem mudar a altura da página.

#### Scenario: Responder
- **WHEN** o usuário responde a uma pergunta, certa ou errada
- **THEN** título, bandeira e opções continuam na mesma posição durante e depois da animação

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
- **WHEN** a bandeira é a do Japão e o usuário escreve "China" e aciona "Verificar"
- **THEN** o campo é marcado como errado, e o feedback mostra "Resposta correta: Japão"

#### Scenario: Campo vazio
- **WHEN** o campo está vazio ou só tem espaços e o usuário aciona "Verificar" ou pressiona Enter
- **THEN** nada é avaliado, e a pergunta continua aberta

#### Scenario: Não sei
- **WHEN** o usuário aciona "Não sei"
- **THEN** a pergunta conta como erro, e o feedback mostra o nome correto

### Requirement: Correção do nome escrito
A correção SHALL ignorar maiúsculas, acentos, pontuação, hífens e espaços a mais, e SHALL aceitar tanto o nome principal quanto os outros nomes do país no catálogo. Qualquer outra diferença MUST contar como erro.

#### Scenario: Sem acentos nem maiúsculas
- **WHEN** a resposta é São Tomé e Príncipe e o usuário escreve "sao tome e principe"
- **THEN** a resposta conta como acerto

#### Scenario: Hífen no lugar de espaço
- **WHEN** a resposta é Guiné-Bissau e o usuário escreve "guine bissau"
- **THEN** a resposta conta como acerto

#### Scenario: Outro nome comum
- **WHEN** a resposta é Países Baixos e o usuário escreve "Holanda"
- **THEN** a resposta conta como acerto, e o feedback informa que o nome usado no jogo é "Países Baixos"

#### Scenario: Nome incompleto
- **WHEN** a resposta é Guiné-Bissau e o usuário escreve "Guiné"
- **THEN** a resposta conta como erro

#### Scenario: Erro de digitação
- **WHEN** a resposta é Brasil e o usuário escreve "Brasl"
- **THEN** a resposta conta como erro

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
