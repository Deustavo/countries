# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Rodada de 10 bandeiras`
- TO: `### Requirement: Rodada sorteada do conjunto configurado`

## MODIFIED Requirements

### Requirement: Rodada sorteada do conjunto configurado
Cada rodada SHALL ter o número de perguntas definido na configuração (5, 10, 20 ou todas as bandeiras do conjunto, limitado ao tamanho do conjunto), com países distintos sorteados aleatoriamente do conjunto configurado.

#### Scenario: Início de rodada
- **WHEN** o usuário inicia uma rodada com a configuração padrão
- **THEN** a rodada contém 10 perguntas e nenhum país aparece como resposta correta mais de uma vez

#### Scenario: Respostas só do conjunto
- **WHEN** o usuário inicia uma rodada com um conjunto de bandeiras configurado
- **THEN** todas as respostas corretas pertencem ao conjunto, e nenhuma bandeira excluída aparece

#### Scenario: Rodadas variam
- **WHEN** o usuário joga duas rodadas seguidas
- **THEN** os países sorteados são escolhidos de novo, sem uma ordem fixa

### Requirement: Pergunta de múltipla escolha
Cada pergunta SHALL exibir uma bandeira e 4 opções com nomes de países, exatamente uma correta, em ordem aleatória. As opções incorretas MUST ser distintas entre si e da correta, MUST vir só do conjunto configurado e SHALL vir preferencialmente da mesma região da resposta.

#### Scenario: Opções exibidas
- **WHEN** uma pergunta é exibida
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

### Requirement: Progresso da rodada
Durante a rodada, o jogo SHALL exibir uma barra de progresso que reflete quantas das perguntas da rodada já foram respondidas.

#### Scenario: Progresso avança
- **WHEN** o usuário responde a 4ª pergunta de uma rodada de 10
- **THEN** a barra de progresso indica 4 de 10

#### Scenario: Rodada de outro tamanho
- **WHEN** o usuário responde a 2ª pergunta de uma rodada de 5
- **THEN** a barra de progresso indica 2 de 5

### Requirement: Tela de resultado
Ao fim da última pergunta, o jogo SHALL exibir o número de acertos sobre o total da rodada, a lista das bandeiras erradas com o nome correto e as ações "Jogar novamente" (nova rodada com a mesma configuração), "Mudar configuração" e "Voltar ao início".

#### Scenario: Fim da rodada
- **WHEN** o usuário aciona "Continuar" após a última pergunta de uma rodada de 10
- **THEN** a tela de resultado mostra "N de 10 acertos", cada bandeira errada com seu nome correto e os botões "Jogar novamente", "Mudar configuração" e "Voltar ao início"

#### Scenario: Jogar novamente
- **WHEN** o usuário aciona "Jogar novamente"
- **THEN** uma nova rodada com a mesma configuração começa, sem passar pela tela de configuração, com a barra de progresso zerada

#### Scenario: Mudar configuração
- **WHEN** o usuário aciona "Mudar configuração"
- **THEN** a tela de configuração aparece preenchida com a configuração da rodada que acabou
