# flag-quiz

## MODIFIED Requirements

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
