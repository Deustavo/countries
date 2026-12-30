## ADDED Requirements

### Requirement: Entrada e saída da página inicial
Ao abrir a página inicial, os seus elementos SHALL subir a partir de baixo da tela até o lugar, um pouco depois um do outro, com o mesmo movimento da folha do jogo e sem criar rolagem. Ao sair dela para outra página do site, tudo SHALL descer até sair da tela, e a outra página MUST abrir somente depois disso. Com movimento reduzido, as duas trocas MUST ser imediatas.

#### Scenario: Abrir a página inicial
- **WHEN** o usuário abre a página inicial ou volta para ela
- **THEN** o título, a frase e os cartões sobem até o lugar, nessa ordem

#### Scenario: Sair para o jogo
- **WHEN** o usuário aciona "Jogar" ou a engrenagem
- **THEN** a página inicial desce inteira e, depois, a folha do jogo sobe

#### Scenario: Voltar pelo navegador
- **WHEN** o usuário entra no jogo e volta com o botão do navegador
- **THEN** a página inicial está visível e responde

#### Scenario: Movimento reduzido
- **WHEN** o sistema do usuário pede movimento reduzido
- **THEN** a página inicial abre e fecha sem animação
