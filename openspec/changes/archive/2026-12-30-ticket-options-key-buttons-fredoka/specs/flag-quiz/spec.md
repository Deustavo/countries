# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
