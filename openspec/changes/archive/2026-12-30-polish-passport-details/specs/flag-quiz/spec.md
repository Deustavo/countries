# Spec Delta

## ADDED Requirements

### Requirement: Foco no resultado
Ao fim da rodada, o foco SHALL ir para o título da tela de resultado.

#### Scenario: Terminar a rodada
- **WHEN** o usuário aciona "Continuar" após a última pergunta
- **THEN** o título do resultado recebe o foco, e um leitor de tela o anuncia

### Requirement: Opções visíveis com o feedback em celulares pequenos
Em telas a partir de 320 × 568 px, quando os nomes das opções cabem em uma linha, o painel de feedback MUST NOT cobrir as opções, sem que o usuário precise rolar a página.

#### Scenario: Errar em um celular pequeno
- **WHEN** o usuário erra uma pergunta com nomes curtos em uma tela de 320 × 568 px
- **THEN** as 4 opções e o botão "Continuar" ficam visíveis ao mesmo tempo
