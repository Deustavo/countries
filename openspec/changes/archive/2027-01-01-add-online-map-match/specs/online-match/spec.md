# Spec Delta

## MODIFIED Requirements

### Requirement: Mesmas perguntas para os dois
A partida SHALL ter 10 perguntas sobre países soberanos do nível médio, com os quatro tipos e as regras do jogo sozinho, iguais e na mesma ordem para os dois. A configuração guardada pelo jogador MUST NOT mudar a partida nem ser mudada por ela.

#### Scenario: Partida nova
- **WHEN** a partida começa
- **THEN** os dois recebem a mesma primeira pergunta, e as 10 são de países soberanos do nível médio

#### Scenario: Sem territórios
- **WHEN** uma partida é sorteada
- **THEN** nem as respostas nem as opções erradas são territórios, como Hong Kong ou Groenlândia, ou as nações do Reino Unido

#### Scenario: Configuração própria
- **WHEN** o jogador tem "Difícil" guardado e joga online
- **THEN** a partida é no médio, com 2 tentativas em "Escrever o nome", e "Jogar sozinho" continua no difícil
