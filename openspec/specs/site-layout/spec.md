# site-layout Specification

## Purpose

Garante que o layout das páginas do site seja estável: elementos já visíveis não mudam de lugar por causa de efeitos do navegador, como o aparecimento da barra de rolagem.

## Requirements

### Requirement: Espaço reservado para a barra de rolagem
Todas as páginas do site SHALL reservar, à direita da tela, o espaço da barra de rolagem vertical, mesmo quando o conteúdo cabe na tela. O aparecimento ou desaparecimento da barra MUST NOT mudar a posição horizontal nem a largura dos elementos.

#### Scenario: A barra aparece
- **WHEN** o conteúdo da página cresce e passa a precisar de rolagem (por exemplo, ao abrir "Escolher bandeiras")
- **THEN** a barra ocupa o espaço já reservado, e os elementos continuam na mesma posição horizontal e com a mesma largura

#### Scenario: A barra some
- **WHEN** o conteúdo diminui e volta a caber na tela
- **THEN** o espaço à direita continua reservado e os elementos não se movem na horizontal

#### Scenario: Troca de página
- **WHEN** o usuário vai de uma página sem rolagem para uma com rolagem
- **THEN** a largura disponível para o conteúdo é a mesma nas duas

#### Scenario: Barra sobreposta ao conteúdo
- **WHEN** o dispositivo usa barras de rolagem que flutuam sobre o conteúdo, como em celulares
- **THEN** nenhum espaço extra é reservado, e os elementos também não se movem
