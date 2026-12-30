# site-theme Specification

## Purpose

Define os temas claro e escuro do site: qual é o padrão, como o usuário troca, como a escolha é lembrada e o que precisa continuar legível nos dois.

## Requirements

### Requirement: Tema escuro como padrão
O site SHALL ser exibido no tema escuro quando não houver uma escolha de tema válida guardada no navegador, qualquer que seja a preferência de cores do sistema operacional.

#### Scenario: Primeira visita
- **WHEN** um usuário sem tema guardado abre qualquer página do site
- **THEN** a página é exibida no tema escuro

#### Scenario: Sistema operacional no modo claro
- **WHEN** um usuário sem tema guardado, com o sistema no modo claro, abre o site
- **THEN** a página é exibida no tema escuro

#### Scenario: Valor guardado inválido
- **WHEN** o valor de tema guardado no navegador não é um tema conhecido
- **THEN** a página é exibida no tema escuro

### Requirement: Troca de tema
A página inicial SHALL oferecer no cabeçalho um controle liga/desliga com o nome acessível "Tema escuro", que alterna entre os temas escuro e claro imediatamente, sem recarregar a página.

#### Scenario: Mudar para o claro
- **WHEN** o usuário aciona o controle com o tema escuro ativo
- **THEN** a página passa ao tema claro e o controle é anunciado como desligado

#### Scenario: Voltar ao escuro
- **WHEN** o usuário aciona o controle com o tema claro ativo
- **THEN** a página passa ao tema escuro e o controle é anunciado como ligado

#### Scenario: Uso pelo teclado
- **WHEN** o usuário leva o foco ao controle e pressiona Espaço ou Enter
- **THEN** o foco é visível e o tema é alternado

### Requirement: Escolha de tema lembrada
O site SHALL guardar no navegador o tema escolhido pelo usuário e aplicá-lo em todas as páginas e nas visitas seguintes.

#### Scenario: Recarregar a página
- **WHEN** o usuário escolhe o tema claro e recarrega a página
- **THEN** a página é exibida no tema claro

#### Scenario: Tema vale no jogo
- **WHEN** o usuário escolhe o tema claro e abre o jogo de bandeiras
- **THEN** o jogo é exibido no tema claro

#### Scenario: Armazenamento indisponível
- **WHEN** o navegador bloqueia o armazenamento local e o usuário aciona o controle de tema
- **THEN** o tema muda na página atual e o site continua funcionando sem erro

### Requirement: Carregamento sem piscar
O site SHALL aplicar o tema guardado antes de exibir a página pela primeira vez, sem mostrar o outro tema durante o carregamento.

#### Scenario: Visita com tema claro guardado
- **WHEN** um usuário com o tema claro guardado abre ou recarrega uma página
- **THEN** a primeira imagem exibida já está no tema claro

### Requirement: Bandeiras fiéis em qualquer tema
As bandeiras SHALL ser exibidas com as mesmas cores nos dois temas, e as que têm áreas transparentes MUST aparecer sobre fundo branco.

#### Scenario: Bandeira com transparência no tema escuro
- **WHEN** a bandeira do Nepal é exibida no tema escuro
- **THEN** a área fora do pavilhão é branca e o contorno azul continua visível

### Requirement: Textos legíveis na capa e no papel
Nos dois temas, os textos de conteúdo e de controles ativos SHALL ter contraste de pelo menos 4.5:1 com o fundo, tanto na capa quanto sobre o papel, e os estados de acerto e erro SHALL continuar distinguíveis.

#### Scenario: Feedback no tema escuro
- **WHEN** o usuário responde a uma pergunta no tema escuro
- **THEN** a mensagem, o ícone de acerto ou erro e as opções destacadas são legíveis, com contraste de pelo menos 4.5:1

#### Scenario: Página inicial no tema claro
- **WHEN** o usuário escolhe o tema claro na página inicial
- **THEN** a capa fica clara, com textos azul-marinho e contraste de pelo menos 4.5:1

#### Scenario: Texto sobre o papel
- **WHEN** um texto é exibido sobre qualquer trecho do degradê do papel
- **THEN** o contraste é de pelo menos 4.5:1 com o trecho em que ele está
