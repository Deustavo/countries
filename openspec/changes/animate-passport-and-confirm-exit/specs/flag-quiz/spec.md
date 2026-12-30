# Spec Delta

## ADDED Requirements

### Requirement: Saída sem confirmação no resultado
Na tela de resultado, as ações de sair SHALL voltar à página inicial sem pedir confirmação.

#### Scenario: Sair pelo resultado
- **WHEN** o usuário aciona o botão de fechar ou "Voltar ao início" no resultado
- **THEN** a folha desce e o site volta para a página inicial, sem janela de confirmação

## MODIFIED Requirements

### Requirement: Sair da rodada
O jogo SHALL oferecer uma ação para sair da rodada e voltar à página inicial a qualquer momento. Com a rodada em andamento, ela MUST pedir confirmação antes de sair.

#### Scenario: Usuário sai
- **WHEN** o usuário aciona o botão de fechar durante a rodada
- **THEN** uma janela pergunta se ele quer abandonar a rodada, e a rodada continua como estava

#### Scenario: Abandonar
- **WHEN** o usuário aciona "Abandonar rodada" na janela
- **THEN** a folha desce e o site volta para a página inicial

#### Scenario: Continuar jogando
- **WHEN** o usuário aciona "Continuar jogando" ou pressiona Esc
- **THEN** a janela fecha e a rodada segue na mesma pergunta, com o mesmo progresso

#### Scenario: Atalhos com a janela aberta
- **WHEN** o usuário pressiona de 1 a 4 com a janela aberta
- **THEN** nenhuma opção é selecionada
