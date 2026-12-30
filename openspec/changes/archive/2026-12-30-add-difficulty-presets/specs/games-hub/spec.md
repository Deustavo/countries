# Spec Delta

## ADDED Requirements

### Requirement: Dificuldade no cartão
O botão "Jogar" do cartão "Bandeiras" SHALL mostrar, numa segunda linha com fonte menor, a dificuldade da próxima rodada: "Fácil", "Médio", "Difícil" ou "Customizado". Sem nada guardado, MUST mostrar "Fácil". O texto MUST fazer parte da descrição acessível de "Jogar".

#### Scenario: Primeira visita
- **WHEN** o usuário sem nada guardado abre a página inicial
- **THEN** a segunda linha de "Jogar" é "Fácil"

#### Scenario: Depois de jogar em outro nível
- **WHEN** o usuário começa uma rodada no difícil e volta à página inicial, pelo jogo ou pelo navegador
- **THEN** a segunda linha de "Jogar" é "Difícil"

#### Scenario: Configuração editada
- **WHEN** o usuário começa uma rodada com opções editadas e volta à página inicial
- **THEN** a segunda linha de "Jogar" é "Customizado"

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela chega ao botão "Jogar" com o nível fácil
- **THEN** ele anuncia "Jogar Bandeiras" e a descrição "Dificuldade: Fácil"

#### Scenario: Armazenamento bloqueado
- **WHEN** o armazenamento do navegador está indisponível
- **THEN** a segunda linha de "Jogar" é "Fácil", sem erro

#### Scenario: Nada se move
- **WHEN** a página inicial termina de carregar e a dificuldade aparece
- **THEN** nenhum outro elemento do cartão muda de lugar, e o botão mantém o tamanho
