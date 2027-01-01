# online-match Specification

## Purpose

Define a partida online de bandeiras entre dois jogadores: o que cada um responde, como o tempo e os pontos contam, o que se sabe do adversário e como ela termina.

## Requirements

### Requirement: Mesmas perguntas para os dois
A partida SHALL ter 10 perguntas sobre países soberanos do nível médio, com os quatro tipos e as regras do jogo sozinho, iguais e na mesma ordem para os dois. A configuração guardada pelo jogador MUST NOT mudar a partida nem ser mudada por ela.

#### Scenario: Partida nova
- **WHEN** a partida começa
- **THEN** os dois recebem a mesma primeira pergunta, e as 10 são de países soberanos do nível médio

#### Scenario: Sem territórios
- **WHEN** uma partida é sorteada
- **THEN** nem as respostas nem as opções erradas são territórios, como Hong Kong ou Groenlândia, ou as nações do Reino Unido

#### Scenario: Configuração própria
- **WHEN** o jogador tem "Difícil" guardado e joga online
- **THEN** a partida é no médio, com 2 tentativas em "Escrever o nome", e "Jogar sozinho" continua no difícil

### Requirement: Cada um no próprio ritmo
Cada jogador SHALL avançar ao acionar "Continuar", sem esperar o adversário.

#### Scenario: Ritmos diferentes
- **WHEN** um jogador está na pergunta 6 e o outro ainda responde a 3
- **THEN** nenhum dos dois é interrompido

#### Scenario: Terminar antes
- **WHEN** um jogador termina a 10ª pergunta antes do outro
- **THEN** ele vê que terminou, o cronômetro e em qual pergunta o adversário está

### Requirement: Resposta imediata na tela
A tela SHALL mostrar o efeito de cada ação do jogador sem esperar a rede: a opção escolhida, a correção, os pares, o nome errado e a próxima pergunta. A API confirma depois, e só ela dá os pontos. Se ela discordar, vale o que ela diz.

#### Scenario: Rede lenta
- **WHEN** o jogador escolhe uma opção e a API leva 1 segundo para responder
- **THEN** a correção aparece na hora, e os pontos, quando a API responde

#### Scenario: Continuar
- **WHEN** a resposta já foi confirmada e o jogador aciona "Continuar"
- **THEN** a próxima pergunta aparece na hora

#### Scenario: Continuar antes da confirmação
- **WHEN** o jogador aciona "Continuar" antes de a API confirmar a resposta
- **THEN** a próxima pergunta aparece sozinha assim que a confirmação chega

#### Scenario: Resposta durante uma queda
- **WHEN** o jogador responde com a conexão caída
- **THEN** a correção aparece, a resposta é enviada quando a conexão volta, e a próxima pergunta espera a volta

### Requirement: Cronômetro da partida
A partida SHALL durar no máximo 2 minutos, com o tempo restante sempre visível e igual para os dois. O cronômetro MUST seguir também durante o feedback e a confirmação de saída.

#### Scenario: Tempo visível
- **WHEN** passam 30 segundos do começo
- **THEN** os dois veem 1:30

#### Scenario: Tempo no fim
- **WHEN** faltam 10 segundos
- **THEN** o cronômetro se destaca sem depender só da cor

#### Scenario: Leitor de tela
- **WHEN** o cronômetro anda
- **THEN** o leitor de tela anuncia só 1 minuto, 30 segundos e 10 segundos restantes, e não cada segundo

#### Scenario: Relógio do aparelho errado
- **WHEN** o relógio do aparelho de um jogador está adiantado
- **THEN** o tempo restante na tela continua certo

### Requirement: Fim da partida
A partida SHALL acabar quando os dois terminarem, quando o tempo acabar ou quando um deles abandonar, o que vier primeiro.

#### Scenario: Os dois terminam
- **WHEN** o segundo jogador responde a 10ª pergunta e aciona "Continuar", com 40 segundos restantes
- **THEN** o resultado aparece na hora para os dois

#### Scenario: Tempo acaba
- **WHEN** o cronômetro chega a 0:00 com um jogador no meio da pergunta 7
- **THEN** a partida acaba sozinha para os dois, e as perguntas sem resposta não valem pontos

#### Scenario: Resposta atrasada
- **WHEN** uma resposta chega depois do fim do tempo
- **THEN** ela não conta

### Requirement: Pontos por acerto e rapidez
Cada acerto SHALL valer 100 pontos mais um bônus de até 100, que diminui por igual até zero em 10 segundos nas perguntas de escolher e em 20 segundos nas de escrever e de ligar os pares. Erro MUST valer zero. O tempo de cada pergunta conta de quando ela é enviada ao jogador até a resposta.

#### Scenario: Acerto rápido e acerto lento
- **WHEN** um jogador acerta uma pergunta de escolher em 2 segundos e o outro, em 15
- **THEN** o primeiro ganha 180 pontos e o segundo, 100

#### Scenario: Erro rápido
- **WHEN** um jogador erra em 1 segundo
- **THEN** ele ganha zero pontos

#### Scenario: Acerto na segunda tentativa
- **WHEN** o jogador erra o nome uma vez e o acerta aos 10 segundos
- **THEN** ele ganha 150 pontos

#### Scenario: Pontos da resposta
- **WHEN** o jogador acerta uma pergunta
- **THEN** o feedback mostra quantos pontos ela valeu

### Requirement: Andamento do adversário
Durante a partida, a tela SHALL mostrar em qual pergunta o adversário está, ou que ele terminou, e se ele perdeu a conexão. Ela MUST NOT mostrar os acertos, os erros nem os pontos dele, nem permitir vê-los antes do fim nos dados recebidos.

#### Scenario: Adversário avança
- **WHEN** o adversário passa da pergunta 4 para a 5
- **THEN** o indicador passa a mostrar 5 de 10, sem mexer no resto da tela

#### Scenario: Adversário sem conexão
- **WHEN** a conexão do adversário cai
- **THEN** o indicador mostra que ele está sem conexão, e a partida continua

#### Scenario: Leitor de tela
- **WHEN** o usuário chega ao indicador com um leitor de tela
- **THEN** ele ouve "Adversário na pergunta 5 de 10", e as mudanças não interrompem a leitura da pergunta

### Requirement: Resultado da partida
Ao fim, cada jogador SHALL ver se venceu, perdeu ou empatou, os pontos e os acertos dos dois, o motivo do fim quando não foi os dois terminarem, e as próprias bandeiras erradas. Vence quem tem mais pontos, ou quem ficou, se o outro abandonou. Pontos iguais são empate.

#### Scenario: Vitória
- **WHEN** a partida acaba com 1.240 pontos contra 980
- **THEN** um jogador vê a vitória e o outro, a derrota, com os mesmos números

#### Scenario: Empate
- **WHEN** os dois têm os mesmos pontos
- **THEN** os dois veem empate

#### Scenario: Depois do resultado
- **WHEN** o resultado aparece
- **THEN** o foco vai para o título, e há "Procurar outra partida" e "Voltar ao início"

### Requirement: Perguntas iguais às do jogo sozinho
As perguntas online SHALL ter a mesma aparência, os mesmos atalhos de teclado e a mesma acessibilidade do jogo sozinho.

#### Scenario: Atalhos
- **WHEN** o jogador pressiona 2 e depois Enter numa pergunta de escolher
- **THEN** a segunda opção é respondida e a próxima pergunta aparece

#### Scenario: Tela estreita
- **WHEN** a partida é exibida em 320 px de largura
- **THEN** o cronômetro, o andamento dos dois e a pergunta cabem sem rolagem horizontal
