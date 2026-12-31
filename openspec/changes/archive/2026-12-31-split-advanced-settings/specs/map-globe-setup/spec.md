## MODIFIED Requirements

### Requirement: Tela de configuração do globo
O endereço `/jogos/mapa/configurar` SHALL mostrar a configuração, preenchida com a última que foi salva, com os mesmos controles e a mesma organização da configuração de "Bandeiras do mundo", inclusive a seção recolhível "Configurações avançadas". A rodada MUST começar somente quando o usuário acionar "Começar". Sair antes disso MUST NOT mudar o que está salvo.

#### Scenario: Abrir a configuração
- **WHEN** o usuário aciona a engrenagem do cartão "Países no mapa"
- **THEN** a tela mostra, nesta ordem, dificuldade, "Mostrar na pergunta", tamanho da rodada e "Configurações avançadas", que está fechada

#### Scenario: Abrir as avançadas
- **WHEN** o usuário aciona "Configurações avançadas"
- **THEN** a seção mostra, nesta ordem, continentes, "Só países soberanos", tentativas e "Escolher países"

#### Scenario: Países insuficientes ao abrir
- **WHEN** a configuração abre com menos de 4 países no conjunto
- **THEN** "Configurações avançadas" já está aberta

#### Scenario: Sair sem começar
- **WHEN** o usuário com "Fácil" salvo escolhe "Difícil" e sai pelo botão de fechar
- **THEN** a próxima rodada continua no fácil
