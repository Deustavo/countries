# map-globe-online Specification

## Purpose

Define a partida online de "Países no mapa" entre dois jogadores: que países são perguntados, como se responde no globo, como os pontos contam e o que o resultado mostra. Fila, cronômetro, andamento do adversário, quedas e fim seguem o modo online de bandeiras.

## Requirements

### Requirement: Mesmos países para os dois
A partida SHALL ter 10 países distintos, sorteados entre os soberanos do nível médio do mapa, iguais e na mesma ordem para os dois. A configuração guardada do jogo sozinho MUST NOT mudar a partida nem ser mudada por ela.

#### Scenario: Partida nova
- **WHEN** a partida começa
- **THEN** os dois recebem o mesmo primeiro país, e os 10 são soberanos do nível médio

#### Scenario: Territórios e nações do Reino Unido
- **WHEN** uma partida é sorteada
- **THEN** nenhum dos países é território, como Groenlândia ou Porto Rico, nem Inglaterra, Escócia ou País de Gales

#### Scenario: Configuração própria
- **WHEN** o jogador tem "Difícil" e "Só o nome" guardados e joga online
- **THEN** a partida usa a bandeira e o nome, com países do médio, e "Jogar sozinho" continua como estava

### Requirement: Pergunta com bandeira e nome
Cada pergunta online SHALL mostrar a bandeira e o nome do país, sobre o globo do jogo sozinho, com os mesmos gestos, zoom, marcadores, teclado e acessibilidade.

#### Scenario: Pergunta
- **WHEN** a partida começa
- **THEN** a tela mostra a bandeira e o nome do primeiro país, o globo, o cronômetro e o andamento dos dois

#### Scenario: Tela estreita
- **WHEN** a partida é exibida em 320 px de largura
- **THEN** o cronômetro, o andamento dos dois, a pergunta e a barra de resposta cabem sem rolagem horizontal

### Requirement: Selecionar e confirmar no globo
Tocar um país SHALL só selecioná-lo; a resposta MUST valer apenas ao confirmar, pelo botão ou por um novo toque no país selecionado, como no jogo sozinho. Só a resposta confirmada vai para a API.

#### Scenario: Trocar a seleção
- **WHEN** o jogador toca Peru e depois Chile, sem confirmar
- **THEN** só Chile fica selecionado, e nenhuma tentativa é gasta

#### Scenario: Confirmar
- **WHEN** o jogador seleciona um país e aciona "Confirmar"
- **THEN** a correção aparece na hora, e os pontos, quando a API responde

### Requirement: Três tentativas por país
Cada país SHALL aceitar até 3 respostas erradas confirmadas. Na terceira, ou com "Não sei", a pergunta MUST acabar em erro e mostrar onde fica o país. Um país já errado na pergunta não pode ser escolhido de novo.

#### Scenario: Erro antes da última tentativa
- **WHEN** o jogador confirma um país errado na primeira tentativa
- **THEN** o país errado fica marcado, a pergunta continua, e o país certo não é revelado

#### Scenario: Terceiro erro
- **WHEN** o jogador confirma o terceiro país errado
- **THEN** a pergunta acaba em erro, o globo mostra o país certo, e aparece "Continuar"

#### Scenario: Não sei
- **WHEN** o jogador aciona "Não sei"
- **THEN** a pergunta acaba em erro, vale zero ponto, e o globo mostra o país certo

### Requirement: Pontos no mapa
Cada acerto SHALL valer 100 pontos mais um bônus de até 100, que diminui por igual até zero em 20 segundos, contados de quando a pergunta é enviada ao jogador até a resposta certa. Erro MUST valer zero, e errar antes de acertar só custa o tempo gasto.

#### Scenario: Acerto rápido e acerto lento
- **WHEN** um jogador acerta em 4 segundos e o outro, em 25
- **THEN** o primeiro ganha 180 pontos e o segundo, 100

#### Scenario: Acerto na segunda tentativa
- **WHEN** o jogador erra uma vez e acerta aos 10 segundos
- **THEN** ele ganha 150 pontos

#### Scenario: Pontos da resposta
- **WHEN** o jogador acerta um país
- **THEN** o feedback mostra quantos pontos ele valeu

### Requirement: Andamento do adversário no mapa
Durante a partida, a tela SHALL mostrar só em qual pergunta o adversário está, se terminou e se perdeu a conexão. Os acertos, erros, países tocados e pontos dele MUST NOT aparecer nem chegar ao navegador antes do fim.

#### Scenario: Adversário erra
- **WHEN** o adversário confirma um país errado
- **THEN** nada muda na tela do outro jogador

### Requirement: Resultado da partida do mapa
Ao fim, cada jogador SHALL ver se venceu, perdeu ou empatou, os pontos e os acertos dos dois, o motivo do fim quando não foi os dois terminarem, e os próprios países errados, com bandeira e nome.

#### Scenario: Revisão
- **WHEN** a partida acaba e o jogador errou Laos e Paraguai
- **THEN** o resultado lista Laos e Paraguai, com as bandeiras

#### Scenario: Depois do resultado
- **WHEN** o resultado aparece
- **THEN** o foco vai para o título, e há "Procurar outra partida" e "Voltar ao início"
