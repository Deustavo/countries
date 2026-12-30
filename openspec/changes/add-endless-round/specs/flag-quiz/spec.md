# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
