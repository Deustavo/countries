# Spec Delta

## ADDED Requirements

### Requirement: Folha que sobe ao abrir
Ao abrir a configuração ou uma rodada, a folha de papel SHALL subir a partir de baixo da tela até o seu lugar, uma única vez e sem criar rolagem.

#### Scenario: Abrir uma rodada
- **WHEN** o usuário aciona "Jogar" na página inicial
- **THEN** a folha sobe até o lugar, com a pergunta nela

#### Scenario: Da última pergunta ao resultado
- **WHEN** o usuário continua depois da última pergunta
- **THEN** o resultado aparece na mesma folha, que não se move

### Requirement: Folha que desce ao fechar
Ao sair do jogo ou trocar de tela, a folha SHALL descer até sair da tela, e a próxima etapa MUST começar somente depois disso. Enquanto desce, a folha não responde a ações.

#### Scenario: Trocar de tela
- **WHEN** o usuário aciona "Começar", "Jogar novamente" ou "Mudar configuração"
- **THEN** a folha atual desce e, depois, a folha da próxima tela sobe

#### Scenario: Sair do jogo
- **WHEN** o usuário sai para a página inicial
- **THEN** a folha desce e, depois, a página inicial abre

#### Scenario: Voltar pelo navegador
- **WHEN** o usuário sai do jogo e volta com o botão do navegador
- **THEN** a folha está visível

### Requirement: Folha com movimento reduzido
Quando o sistema do usuário pede movimento reduzido, as telas de jogo MUST abrir e fechar imediatamente, sem animação.

#### Scenario: Preferência ativa
- **WHEN** o usuário com movimento reduzido aciona "Começar"
- **THEN** a pergunta aparece imediatamente
