# online-players Specification

## Purpose

O que o site sabe do servidor online antes de alguém entrar na fila: se está no ar e quantas pessoas há em cada jogo.

## Requirements

### Requirement: Jogadores online de cada jogo
O site SHALL mostrar, para cada jogo com modo online, quantas pessoas procuram ou jogam uma partida dele agora, segundo o servidor. O texto MUST ser "1 jogador online" para uma pessoa e "X jogadores online" nos outros casos, inclusive zero.

#### Scenario: Plural e singular
- **WHEN** o servidor informa 0, 1, 2 ou 1234 pessoas num jogo
- **THEN** o texto é "0 jogadores online", "1 jogador online", "2 jogadores online" ou "1.234 jogadores online"

#### Scenario: Quem só visita não conta
- **WHEN** alguém está na página inicial ou joga sozinho
- **THEN** o número não o inclui

### Requirement: Servidor offline
O site SHALL tratar o servidor como offline quando ele não responde em 5 segundos, responde com erro, responde algo fora do contrato ou não está configurado. A recusa por excesso de consultas MUST NOT contar como offline.

#### Scenario: Sem resposta
- **WHEN** a consulta falha ou passa de 5 segundos
- **THEN** o site mostra "Servidor offline" em todos os jogos

#### Scenario: Limite diário do servidor atingido
- **WHEN** o servidor responde com erro porque o limite do dia acabou
- **THEN** o site mostra "Servidor offline", e jogar sozinho continua funcionando

#### Scenario: Excesso de consultas
- **WHEN** o servidor recusa a consulta por excesso de uso
- **THEN** o site mantém o que já mostrava

#### Scenario: Ainda sem resposta
- **WHEN** a página acabou de abrir e a primeira consulta não terminou
- **THEN** o modo online fica disponível, sem número e sem "Servidor offline"

### Requirement: Atualização enquanto a página está visível
Com a página inicial visível, o site SHALL consultar o servidor ao abrir e a cada minuto, ou a cada 20 segundos enquanto ele está offline. Com a página oculta, MUST NOT consultar; ao voltar a ser vista, MUST consultar de novo.

#### Scenario: Servidor volta
- **WHEN** o servidor volta a responder com a página aberta e visível
- **THEN** em até 25 segundos o modo online fica disponível, com o número, sem recarregar a página

#### Scenario: Servidor cai
- **WHEN** o servidor para de responder com a página aberta e visível
- **THEN** em até 65 segundos o site mostra "Servidor offline"

#### Scenario: Aba em segundo plano
- **WHEN** a aba fica oculta por 10 minutos
- **THEN** nenhuma consulta é feita nesse tempo, e uma é feita assim que ela volta a ser vista

#### Scenario: Foco do teclado
- **WHEN** o foco está no botão "Jogar online" e o servidor cai ou volta
- **THEN** o foco continua nesse botão

#### Scenario: Leitor de tela
- **WHEN** o número muda com a página aberta
- **THEN** o leitor de tela não o anuncia sozinho, só quando a pessoa chega ao botão
