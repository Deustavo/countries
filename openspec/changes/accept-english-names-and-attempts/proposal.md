# Proposal

## Why

Em "Escrever o nome", quem escreve "Germany" para a Alemanha erra, mesmo reconhecendo a bandeira. E um único deslize, como "Brasl", já encerra a pergunta. O jogo deve cobrar o conhecimento da bandeira, não o idioma nem a digitação perfeita.

## What Changes

- **Nomes em inglês**: "Escrever o nome" aceita o nome do país em português ou em inglês, para todos os países e territórios do catálogo. No acerto em inglês, o feedback mostra o nome em português usado no jogo.
- **Tentativas**: um nome errado não encerra mais a pergunta. O jogo avisa que o nome está errado, mostra quantas tentativas restam e deixa corrigir o texto. A pergunta só conta como erro, e só revela a resposta, quando as tentativas acabam ou o jogador aciona "Não sei".
- **Acerto em qualquer tentativa**: acertar na 2ª ou na 3ª conta como acerto normal.
- **Configuração**: um controle novo, "Tentativas para escrever o nome", com 1, 2, 3 ou infinitas, e 3 por padrão. Com 1, o jogo funciona como hoje. Quem já tem uma configuração guardada mantém as escolhas e passa a ter 3 tentativas.

Fora do escopo: tentativas nos outros tipos de pergunta, tolerância automática a erros de digitação, dicas entre as tentativas, pontuação menor por acertar depois da primeira, interface em inglês e busca por nome em inglês na lista de bandeiras.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `flag-catalog`: os outros nomes aceitos passam a incluir os nomes em inglês.
- `flag-quiz`: correção do nome em inglês e várias tentativas em "Escrever o nome".
- `flag-quiz-setup`: escolha da quantidade de tentativas e gravação dessa escolha.

## Impact

- `tools/scripts` e `libs/countries`: o gerador acrescenta os nomes em inglês, e `countries.json` é regenerado. As bandeiras não mudam.
- `libs/ui`: `TextField` ganha um texto de apoio opcional.
- `libs/games/flag-quiz`: estado da rodada, configuração, gravação (versão 3) e telas.
- `apps/web-e2e`: testes de tentativas, de nome em inglês e da nova configuração. Os que esperam erro na primeira resposta escrita mudam.
- Sem dependências novas: os nomes em inglês vêm do `world-countries`, que o gerador já usa.
