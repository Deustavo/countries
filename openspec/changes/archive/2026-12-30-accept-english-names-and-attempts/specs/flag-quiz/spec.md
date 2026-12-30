# Spec Delta

## ADDED Requirements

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
Enquanto a pergunta está aberta, o jogo SHALL mostrar junto ao campo quantas tentativas restam, ou que são infinitas. Depois de uma tentativa errada, o campo SHALL ficar marcado como errado até o usuário mudar o texto, manter o texto escrito e receber o foco. Ao ficar marcado como errado por causa de um nome enviado, o campo SHALL tremer, exceto com movimento reduzido. O aviso MUST NOT depender só da cor, MUST ser anunciado a leitores de tela e MUST NOT revelar o nome do país.

#### Scenario: Antes da primeira tentativa
- **WHEN** a pergunta aparece com o limite em 3
- **THEN** a tela informa que o usuário tem 3 tentativas

#### Scenario: Corrigir o texto
- **WHEN** o usuário errou com "Brasl" e muda o texto
- **THEN** o campo deixa de estar marcado como errado, e o número de tentativas restantes continua visível

#### Scenario: Campo treme no erro
- **WHEN** o usuário envia um nome errado, na última tentativa ou antes dela
- **THEN** o campo treme uma vez

#### Scenario: Sem tremor
- **WHEN** o usuário aciona "Não sei", ou envia um nome errado com movimento reduzido ativado no sistema
- **THEN** o campo não treme

#### Scenario: Verificar com o mouse
- **WHEN** o usuário aciona "Verificar" com um nome errado e ainda há tentativas
- **THEN** o foco volta ao campo, com o texto mantido

#### Scenario: Resposta ainda escondida
- **WHEN** o usuário erra uma tentativa que não é a última
- **THEN** não aparecem o nome do país, o carimbo nem o botão "Continuar", e o progresso da rodada não muda

#### Scenario: Tela estável entre tentativas
- **WHEN** o usuário erra uma tentativa, com ou sem outras restantes
- **THEN** o título, a bandeira, o campo e os botões continuam na mesma posição

## MODIFIED Requirements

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
