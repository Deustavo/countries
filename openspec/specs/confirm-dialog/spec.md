# confirm-dialog Specification

## Purpose

Define a janela que pede confirmação antes de uma ação que descarta algo do usuário, operável por teclado e leitor de tela.

## Requirements

### Requirement: Janela de confirmação
A janela SHALL mostrar um título, uma explicação e dois botões, um que confirma e um que cancela. Enquanto ela estiver aberta, o resto da página MUST ficar bloqueado.

#### Scenario: Confirmar
- **WHEN** o usuário aciona o botão que confirma
- **THEN** a ação é executada

#### Scenario: Cancelar
- **WHEN** o usuário aciona o botão que cancela ou pressiona Esc
- **THEN** a janela fecha, nada é executado e o foco volta ao controle que a abriu

### Requirement: Acessibilidade da janela de confirmação
A janela SHALL ser anunciada com o título e a explicação, e o foco MUST começar no botão que cancela.

#### Scenario: Abrir com leitor de tela
- **WHEN** a janela abre
- **THEN** o título e a explicação são o nome e a descrição dela, e o foco está no botão que cancela
