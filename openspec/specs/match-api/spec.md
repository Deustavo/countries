# match-api Specification

## Purpose

Garantias que a API de partidas dá ao site e às pessoas que jogam: partidas justas, uso limitado, dados mínimos e erros previsíveis.

## Requirements

### Requirement: Servidor como árbitro
A API SHALL sortear as perguntas, corrigir as respostas, contar o tempo e somar os pontos. Pontos, acertos ou tempos enviados pelo site MUST NOT ser aceitos.

#### Scenario: Site adulterado
- **WHEN** um cliente envia uma mensagem que diz quantos pontos tem
- **THEN** a mensagem é recusada, e a pontuação não muda

#### Scenario: Pergunta já respondida
- **WHEN** um cliente envia uma segunda resposta para a mesma pergunta, ou uma resposta para outra que não é a atual dele
- **THEN** ela é ignorada

### Requirement: Uma pergunta de cada vez
A API SHALL enviar a cada jogador só a pergunta atual dele e, depois que ele a responde, também a seguinte, para "Continuar" não esperar a rede. As outras MUST NOT sair do servidor antes da hora.

#### Scenario: Dados recebidos
- **WHEN** o jogador ainda não respondeu à pergunta 3
- **THEN** nada do que o navegador recebeu tem as perguntas de 4 a 10

#### Scenario: Pergunta respondida
- **WHEN** o jogador responde à pergunta 3
- **THEN** ele recebe a pergunta 4, e nada das de 5 a 10

### Requirement: Ação contada uma vez
A API SHALL tratar cada ação numerada de um jogador uma vez só, na ordem, e dizer até qual já tratou.

#### Scenario: Ação reenviada depois de uma queda
- **WHEN** o site reenvia uma ação que a API já tinha tratado
- **THEN** ela é ignorada, e os pontos não mudam

### Requirement: Mensagens validadas
A API SHALL recusar qualquer mensagem fora do contrato: tipo desconhecido, campo a mais ou a menos, valor inválido ou tamanho acima de 1 KB. A recusa MUST NOT derrubar a partida nem revelar detalhes internos.

#### Scenario: Mensagem inválida
- **WHEN** um cliente envia um texto que não é JSON
- **THEN** ele recebe um código de erro genérico, e a partida do adversário continua normal

#### Scenario: Insistência
- **WHEN** um cliente envia mensagens inválidas ou rápidas demais repetidamente
- **THEN** a conexão dele é encerrada, sem afetar o adversário

### Requirement: Só o site usa a API pelo navegador
A API SHALL aceitar pedidos e conexões de navegador só dos endereços do site que estão na configuração.

#### Scenario: Outro site
- **WHEN** uma página de outro endereço tenta entrar na fila ou numa partida
- **THEN** a API recusa

### Requirement: Limite de uso
A API SHALL limitar quantas conexões, à fila ou a partidas, são abertas por minuto a partir de um mesmo endereço de rede.

#### Scenario: Entradas demais
- **WHEN** o limite é ultrapassado
- **THEN** a API recusa com o motivo "muitas tentativas", e o site pede para esperar um pouco

### Requirement: Acesso à partida
Só os dois jogadores que a fila juntou SHALL entrar na partida, cada um com uma credencial secreta própria. Ela MUST NOT aparecer em endereços, nos registros nem para o adversário.

#### Scenario: Tomar o lugar de alguém
- **WHEN** alguém que conhece o identificador da partida tenta entrar sem uma das duas credenciais
- **THEN** a API recusa, e a partida não é afetada

### Requirement: Dados mínimos e temporários
A API SHALL guardar só o necessário para a partida e apagar tudo em até 10 minutos depois do fim dela. Ela MUST NOT guardar nome, e-mail, endereço de rede ou texto digitado além da partida, nem pô-los nos registros.

#### Scenario: Depois da partida
- **WHEN** passam 10 minutos do fim
- **THEN** nada da partida continua guardado, e a credencial não funciona mais

### Requirement: Sem cobrança
A API SHALL funcionar num plano gratuito. Se o limite do plano acabar, ela MUST parar de responder até o limite voltar, sem gerar cobrança.

#### Scenario: Limite do dia atingido
- **WHEN** o limite diário do plano acaba
- **THEN** o site mostra o modo online como indisponível, e jogar sozinho continua funcionando
