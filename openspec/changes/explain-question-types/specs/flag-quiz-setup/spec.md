# flag-quiz-setup

## ADDED Requirements

### Requirement: Ajuda sobre os tipos de pergunta
O grupo "Tipos de pergunta" SHALL ter um botão "?" que abre uma janela modal com uma etapa para cada tipo, na ordem da configuração, estejam eles marcados ou não. Cada etapa SHALL mostrar o nome do tipo, um exemplo ilustrado, uma explicação e a posição ("Etapa 1 de 4"). A janela MUST ser operável por teclado, MUST anunciar a troca de etapa a leitores de tela e MUST NOT mudar a configuração.

#### Scenario: Abrir a ajuda
- **WHEN** o usuário aciona o "?" de "Tipos de pergunta"
- **THEN** a janela abre na etapa 1 de 4, que explica "Escolher o país", com "Voltar" indisponível

#### Scenario: Percorrer as etapas
- **WHEN** o usuário aciona "Próximo" até a última etapa
- **THEN** a janela explica, nesta ordem, "Escolher o país", "Escolher a bandeira", "Escrever o nome" e "Ligar os pares", e a última etapa mostra "Entendi" no lugar de "Próximo"

#### Scenario: Voltar uma etapa
- **WHEN** o usuário está na etapa 2 e aciona "Voltar"
- **THEN** a janela mostra a etapa 1

#### Scenario: Fechar
- **WHEN** o usuário aciona "Entendi", o "×" da janela ou a tecla Esc
- **THEN** a janela fecha, o foco volta ao "?" e a configuração continua como estava

#### Scenario: Reabrir
- **WHEN** o usuário fecha a janela na etapa 3 e aciona o "?" de novo
- **THEN** a janela abre na etapa 1

#### Scenario: Janela estável
- **WHEN** o usuário troca de etapa
- **THEN** a janela não muda de tamanho, e os botões continuam no mesmo lugar
