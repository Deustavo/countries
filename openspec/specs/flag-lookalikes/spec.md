# flag-lookalikes Specification

## Purpose

Bandeiras parecidas no jogo Bandeiras do mundo: quais são, como o sorteio evita misturá-las numa pergunta e a sigla do continente que as desempata, para o jogador não errar uma bandeira que conhece.

## Requirements

### Requirement: Grupos de bandeiras parecidas
O jogo SHALL manter grupos de bandeiras parecidas, cada um classificado como "quase idênticas" ou "com detalhe". Uma bandeira SHALL poder estar em mais de um grupo. Todo grupo MUST ter pelo menos 2 bandeiras, todas do catálogo.

#### Scenario: Quase idênticas
- **WHEN** os grupos são consultados
- **THEN** Romênia e Chade, Indonésia e Mônaco, e Países Baixos e Luxemburgo são quase idênticas

#### Scenario: Com detalhe
- **WHEN** os grupos são consultados
- **THEN** Austrália e Nova Zelândia, Egito e Iraque, e Honduras e El Salvador são parecidas com detalhe

### Requirement: Parecidas separadas nas perguntas
As 4 bandeiras ou países de uma pergunta MUST NOT incluir dois do mesmo grupo, enquanto o conjunto configurado tiver outros para completar a pergunta. No nível difícil, a regra SHALL valer só para as quase idênticas.

#### Scenario: Níveis fácil e médio
- **WHEN** a resposta é a Austrália e o nível é o médio
- **THEN** a Nova Zelândia não está entre as opções

#### Scenario: Incorretas parecidas entre si
- **WHEN** a resposta é o Japão e o Egito está entre as opções, no nível médio
- **THEN** o Iraque não está entre as opções

#### Scenario: Nível difícil
- **WHEN** o nível é o difícil
- **THEN** Austrália e Nova Zelândia podem aparecer na mesma pergunta, mas Romênia e Chade não

#### Scenario: Customizado
- **WHEN** a dificuldade é "Customizado"
- **THEN** valem os dois graus de grupo, como nos níveis fácil e médio

#### Scenario: Conjunto sem alternativa
- **WHEN** o conjunto configurado tem só Romênia, Chade, Brasil e Japão
- **THEN** a rodada funciona, e cada pergunta com 4 países usa esses 4

### Requirement: Sigla do continente
Quando a sigla desempata, a bandeira SHALL mostrar a sigla do seu continente no canto inferior direito: AF, AM, AN (Antártida), AS, EU ou OC. Em "Escrever o nome", ela desempata se a bandeira tem uma parecida de outro continente no catálogo. Nos outros tipos, se essa parecida está na mesma pergunta. Nos demais casos, a sigla MUST NOT aparecer.

#### Scenario: Escrever o nome
- **WHEN** "Escrever o nome" mostra a bandeira da Romênia
- **THEN** a bandeira traz a sigla "EU"

#### Scenario: Parecida só no mesmo continente
- **WHEN** "Escrever o nome" mostra a bandeira da Austrália
- **THEN** a bandeira não traz sigla

#### Scenario: Bandeira sem parecida
- **WHEN** "Escrever o nome" mostra a bandeira do Japão
- **THEN** a bandeira não traz sigla

#### Scenario: Opções sem parecidas
- **WHEN** "Escolher a bandeira" mostra a da Romênia e a do Chade não está entre as opções
- **THEN** a bandeira da Romênia não traz sigla

#### Scenario: Parecidas na mesma pergunta
- **WHEN** "Escolher a bandeira" ou "Ligar os pares" mostra as bandeiras da Romênia e do Chade
- **THEN** elas trazem "EU" e "AF", e as outras não trazem sigla

#### Scenario: Parecida só entre os nomes
- **WHEN** "Escolher o país" mostra a bandeira da Romênia, e o Chade está entre os nomes
- **THEN** a bandeira traz a sigla "EU"

### Requirement: Sigla legível e acessível
A sigla MUST ter contraste de pelo menos 4.5:1 sobre qualquer bandeira, nos dois temas, e MUST NOT mudar o tamanho da bandeira. O nome acessível da bandeira SHALL trazer o continente por extenso quando houver sigla, e MUST NOT trazer o nome do país antes da resposta.

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela lê a bandeira da Romênia em "Escrever o nome"
- **THEN** ele anuncia que é uma bandeira a identificar, da Europa, sem dizer o nome do país

#### Scenario: Bandeira pequena
- **WHEN** a sigla aparece em "Ligar os pares" numa tela de 320 px de largura
- **THEN** ela fica legível dentro da bandeira, e os blocos continuam alinhados

### Requirement: Dica da sigla
Passar o mouse sobre a sigla SHALL mostrar o nome do continente por extenso, no formato "Continente: América". Em telas de toque, tocar na sigla SHALL mostrar a mesma dica e MUST NOT responder à pergunta; tocar fora dela SHALL fechá-la. Pelo teclado, a dica SHALL aparecer quando a bandeira, ou a opção que a contém, recebe o foco. A dica MUST NOT mudar o lugar nem o tamanho de nada na tela.

#### Scenario: Passar o mouse
- **WHEN** o usuário passa o mouse sobre a sigla "EU"
- **THEN** aparece "Continente: Europa", que some quando o mouse sai

#### Scenario: Tocar na sigla de uma opção
- **WHEN** o usuário toca na sigla de uma bandeira em "Escolher a bandeira"
- **THEN** a dica aparece, e a pergunta continua sem resposta

#### Scenario: Tocar fora
- **WHEN** a dica está aberta e o usuário toca em outro lugar
- **THEN** a dica some

#### Scenario: Teclado
- **WHEN** uma bandeira com sigla recebe o foco pelo teclado
- **THEN** a dica aparece

### Requirement: Explicação da sigla
A ajuda sobre os tipos de pergunta SHALL explicar, na etapa "Escrever o nome", que a sigla do continente aparece quando há uma bandeira parecida em outro continente.

#### Scenario: Ler a ajuda
- **WHEN** o usuário abre a ajuda e chega à etapa "Escrever o nome"
- **THEN** o texto explica a sigla, e a janela não muda de tamanho entre as etapas
